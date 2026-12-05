import { createHash, timingSafeEqual } from 'node:crypto';
import { NextResponse, type NextRequest } from 'next/server';
import { readBoundedJsonBody } from '@/lib/http/read-json-body';
import { enforceRateLimit, getClientIp } from '@/lib/ratelimit';
import { createAdminClient } from '@/lib/supabase/admin';
import { trackOrderBodySchema } from '@/lib/validators/tracking';
import type {
  PublicShipmentDTO,
  PublicShipmentEventDTO,
  PublicTimelineEventDTO,
  PublicTrackedOrderDTO,
  PublicTrackedOrderItemDTO,
} from '@/types/tracking';

const GENERIC_TRACK_NOT_FOUND_ERROR =
  'Pesanan tidak ditemukan atau email tidak sesuai.';

function emailsMatchConstantTime(left: string, right: string): boolean {
  const hashLeft = createHash('sha256').update(left, 'utf8').digest();
  const hashRight = createHash('sha256').update(right, 'utf8').digest();
  return timingSafeEqual(hashLeft, hashRight);
}

export async function POST(request: NextRequest) {
  try {
    // 1. Single-point Upstash sliding-window rate limit: 10 req/min per IP
    const ip = getClientIp(request);
    const rateResult = await enforceRateLimit('track', ip);
    if (!rateResult.success) {
      return NextResponse.json(
        {
          error:
            'Terlalu banyak percobaan pelacakan. Silakan tunggu sekitar 1 menit.',
        },
        { status: 429, headers: rateResult.headers }
      );
    }

    // 2. Bounded JSON read + strict Zod v4 validation
    const bodyResult = await readBoundedJsonBody(request, { maxBytes: 4_096 });
    if (!bodyResult.ok) {
      return NextResponse.json(
        { error: bodyResult.error },
        { status: bodyResult.status, headers: rateResult.headers }
      );
    }

    const parsed = trackOrderBodySchema.safeParse(bodyResult.data);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error:
            parsed.error.issues[0]?.message ??
            'Kode pesanan dan email tidak valid.',
        },
        { status: 400, headers: rateResult.headers }
      );
    }

    const { order_code, email } = parsed.data;
    const admin = createAdminClient();

    // 3. Query minimal non-PII order header fields (never select shipping_address_encrypted)
    const { data: order, error: orderError } = await admin
      .from('orders')
      .select(
        'id, order_code, user_id, status, shipping_city_name, courier_service, created_at'
      )
      .eq('order_code', order_code)
      .maybeSingle();

    if (orderError) {
      console.error('[POST /api/track] Order lookup error:', orderError.message);
      return NextResponse.json(
        { error: 'Gagal memeriksa status pesanan.' },
        { status: 500, headers: rateResult.headers }
      );
    }

    if (!order) {
      return NextResponse.json(
        { error: GENERIC_TRACK_NOT_FOUND_ERROR },
        { status: 404, headers: rateResult.headers }
      );
    }

    // 4. Verify account email in constant time; missing/empty owner email safely returns 404
    const { data: authUserResult, error: authUserError } =
      await admin.auth.admin.getUserById(order.user_id);

    const ownerEmail =
      authUserResult?.user?.email?.trim().toLowerCase() ?? '';

    if (
      authUserError ||
      !ownerEmail ||
      !emailsMatchConstantTime(ownerEmail, email)
    ) {
      return NextResponse.json(
        { error: GENERIC_TRACK_NOT_FOUND_ERROR },
        { status: 404, headers: rateResult.headers }
      );
    }

    // 5. Fetch strictly non-PII items, shipments, and shipment_events
    const [itemsRes, shipmentsRes] = await Promise.all([
      admin
        .from('order_items')
        .select(
          `
          id,
          product_name_snapshot,
          variant_label_snapshot,
          quantity,
          shipment_id,
          product_variants (
            image_url
          )
        `
        )
        .eq('order_id', order.id),
      admin
        .from('shipments')
        .select(
          `
          id,
          package_label,
          courier_name,
          tracking_number,
          current_status,
          estimated_delivery,
          created_at,
          updated_at,
          shipment_events (
            id,
            shipment_id,
            status,
            location,
            description,
            event_time
          )
        `
        )
        .eq('order_id', order.id)
        .order('created_at', { ascending: true }),
    ]);

    if (itemsRes.error || shipmentsRes.error) {
      console.error('[POST /api/track] Tracking detail lookup error:', {
        itemsError: itemsRes.error?.message ?? null,
        shipmentsError: shipmentsRes.error?.message ?? null,
      });
      return NextResponse.json(
        { error: 'Gagal memuat riwayat pengiriman pesanan.' },
        { status: 500, headers: rateResult.headers }
      );
    }

    const items: PublicTrackedOrderItemDTO[] = (itemsRes.data ?? []).map(
      (item) => {
        const variantObj = Array.isArray(item.product_variants)
          ? item.product_variants[0]
          : item.product_variants;

        return {
          id: item.id,
          product_name_snapshot: item.product_name_snapshot,
          variant_label_snapshot: item.variant_label_snapshot,
          quantity: item.quantity,
          shipment_id: item.shipment_id,
          image_url: variantObj?.image_url ?? null,
        };
      }
    );

    const timelineEvents: PublicTimelineEventDTO[] = [];
    const shipments: PublicShipmentDTO[] = (shipmentsRes.data ?? []).map(
      (shipment) => {
        const events: PublicShipmentEventDTO[] = [
          ...(shipment.shipment_events ?? []),
        ]
          .sort((a, b) => b.event_time.localeCompare(a.event_time))
          .map((ev) => ({
            id: ev.id,
            shipment_id: ev.shipment_id,
            status: ev.status,
            location: ev.location,
            description: ev.description,
            event_time: ev.event_time,
          }));

        for (const ev of events) {
          timelineEvents.push({
            ...ev,
            package_label: shipment.package_label,
            tracking_number: shipment.tracking_number,
            courier_name: shipment.courier_name,
          });
        }

        return {
          id: shipment.id,
          package_label: shipment.package_label,
          courier_name: shipment.courier_name,
          tracking_number: shipment.tracking_number,
          current_status: shipment.current_status,
          estimated_delivery: shipment.estimated_delivery,
          destination_city: order.shipping_city_name,
          created_at: shipment.created_at,
          updated_at: shipment.updated_at,
          events,
        };
      }
    );

    timelineEvents.sort((a, b) => b.event_time.localeCompare(a.event_time));

    const payload: PublicTrackedOrderDTO = {
      order_code: order.order_code,
      status: order.status,
      courier_service: order.courier_service,
      created_at: order.created_at,
      items,
      shipments,
      shipment_events: timelineEvents,
    };

    return NextResponse.json(
      { data: payload },
      {
        status: 200,
        headers: {
          ...rateResult.headers,
          'Cache-Control': 'no-store',
        },
      }
    );
  } catch (err) {
    console.error('[POST /api/track] Unexpected error:', err);
    return NextResponse.json(
      { error: 'Terjadi kesalahan saat melacak pesanan.' },
      { status: 500 }
    );
  }
}

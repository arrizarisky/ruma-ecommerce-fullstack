import { NextResponse, type NextRequest } from 'next/server';
import {
  buildShipmentStageTemplate,
  deriveOrderStatusFromShipments,
  NEXT_SHIPMENT_STATUS,
  SHIPMENT_STAGE_META,
} from '@/lib/constants/shipment-simulator';
import { readBoundedJsonBody } from '@/lib/http/read-json-body';
import { createAdminClient } from '@/lib/supabase/admin';
import { createClient } from '@/lib/supabase/server';
import {
  advanceShipmentBodySchema,
  createShipmentBodySchema,
} from '@/lib/validators/admin-shipments';
import type { OrderStatus } from '@/types/database';

const FULFILLABLE_ORDER_STATUSES = new Set<OrderStatus>([
  'paid',
  'processing',
  'partially_shipped',
  'shipped',
]);

type AdminVerificationResult =
  | { ok: true; adminUserId: string }
  | { ok: false; response: NextResponse };

async function verifyAdminSession(): Promise<AdminVerificationResult> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return {
      ok: false,
      response: NextResponse.json(
        { error: 'Autentikasi diperlukan.' },
        { status: 401 }
      ),
    };
  }

  const { data: profile, error: profileError } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .maybeSingle();

  if (profileError) {
    console.error(
      '[api/admin/shipments] Role verification error:',
      profileError.message
    );
    return {
      ok: false,
      response: NextResponse.json(
        { error: 'Gagal memverifikasi izin administrator.' },
        { status: 500 }
      ),
    };
  }

  if (profile?.role !== 'admin') {
    return {
      ok: false,
      response: NextResponse.json(
        { error: 'Akses ditolak. Khusus administrator.' },
        { status: 403 }
      ),
    };
  }

  return { ok: true, adminUserId: user.id };
}

async function syncOrderStatusFromPackages(
  admin: ReturnType<typeof createAdminClient>,
  orderId: string,
  fallbackStatus: OrderStatus
): Promise<OrderStatus> {
  const [itemsRes, shipmentsRes] = await Promise.all([
    admin.from('order_items').select('shipment_id').eq('order_id', orderId),
    admin.from('shipments').select('current_status').eq('order_id', orderId),
  ]);

  if (itemsRes.error || shipmentsRes.error) {
    throw new Error(
      itemsRes.error?.message ??
        shipmentsRes.error?.message ??
        'Failed loading order state for sync'
    );
  }

  const nextOrderStatus = deriveOrderStatusFromShipments(
    itemsRes.data ?? [],
    shipmentsRes.data ?? [],
    fallbackStatus
  );

  const { error: updateOrderError } = await admin
    .from('orders')
    .update({
      status: nextOrderStatus,
      updated_at: new Date().toISOString(),
    })
    .eq('id', orderId);

  if (updateOrderError) {
    throw new Error(updateOrderError.message);
  }

  return nextOrderStatus;
}

export async function POST(request: NextRequest) {
  try {
    const auth = await verifyAdminSession();
    if (!auth.ok) return auth.response;

    const bodyResult = await readBoundedJsonBody(request, { maxBytes: 16_384 });
    if (!bodyResult.ok) {
      return NextResponse.json(
        { error: bodyResult.error },
        { status: bodyResult.status }
      );
    }

    const parsed = createShipmentBodySchema.safeParse(bodyResult.data);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error:
            parsed.error.issues[0]?.message ??
            'Data pembuatan paket pengiriman tidak valid.',
        },
        { status: 400 }
      );
    }

    const {
      order_id,
      package_label,
      courier_name,
      tracking_number,
      estimated_delivery,
      order_item_ids,
      location: customLocation,
      description: customDescription,
    } = parsed.data;

    const admin = createAdminClient();

    const { data: order, error: orderError } = await admin
      .from('orders')
      .select('id, order_code, status, shipping_city_name')
      .eq('id', order_id)
      .maybeSingle();

    if (orderError) {
      console.error(
        '[POST /api/admin/shipments] Order lookup error:',
        orderError.message
      );
      return NextResponse.json(
        { error: 'Gagal memeriksa data pesanan.' },
        { status: 500 }
      );
    }

    if (!order) {
      return NextResponse.json(
        { error: 'Pesanan tidak ditemukan.' },
        { status: 404 }
      );
    }

    if (!FULFILLABLE_ORDER_STATUSES.has(order.status)) {
      return NextResponse.json(
        {
          error: `Pesanan berstatus "${order.status}" tidak dapat dipecah atau dibuatkan paket baru.`,
        },
        { status: 409 }
      );
    }

    const [itemsRes, existingShipmentsRes] = await Promise.all([
      admin
        .from('order_items')
        .select('id, shipment_id')
        .eq('order_id', order.id),
      admin
        .from('shipments')
        .select('id, tracking_number')
        .eq('order_id', order.id),
    ]);

    if (itemsRes.error || existingShipmentsRes.error) {
      console.error('[POST /api/admin/shipments] Items/shipments lookup error');
      return NextResponse.json(
        { error: 'Gagal memeriksa daftar item pesanan.' },
        { status: 500 }
      );
    }

    const orderItemMap = new Map(
      (itemsRes.data ?? []).map((item) => [item.id, item])
    );

    for (const itemId of order_item_ids) {
      const targetItem = orderItemMap.get(itemId);
      if (!targetItem) {
        return NextResponse.json(
          {
            error:
              'Terdapat item yang tidak termasuk dalam pesanan yang dipilih.',
          },
          { status: 400 }
        );
      }
      if (targetItem.shipment_id !== null) {
        return NextResponse.json(
          {
            error:
              'Sebagian item yang dipilih sudah terikat ke paket pengiriman lain.',
          },
          { status: 409 }
        );
      }
    }

    const duplicateResi = (existingShipmentsRes.data ?? []).some(
      (s) => s.tracking_number.toUpperCase() === tracking_number
    );
    if (duplicateResi) {
      return NextResponse.json(
        {
          error: `Nomor resi ${tracking_number} sudah digunakan pada pesanan ini.`,
        },
        { status: 409 }
      );
    }

    const nowIso = new Date().toISOString();
    const { data: createdShipment, error: insertShipmentError } = await admin
      .from('shipments')
      .insert({
        order_id: order.id,
        package_label,
        courier_name,
        tracking_number,
        current_status: 'packed',
        estimated_delivery: estimated_delivery ?? null,
        updated_at: nowIso,
      })
      .select(
        'id, order_id, package_label, courier_name, tracking_number, current_status, estimated_delivery, created_at, updated_at'
      )
      .single();

    if (insertShipmentError || !createdShipment) {
      console.error(
        '[POST /api/admin/shipments] Shipment insert error:',
        insertShipmentError?.message
      );
      return NextResponse.json(
        { error: 'Gagal membuat paket pengiriman baru.' },
        { status: 500 }
      );
    }

    const { data: boundItems, error: bindItemsError } = await admin
      .from('order_items')
      .update({ shipment_id: createdShipment.id })
      .eq('order_id', order.id)
      .in('id', order_item_ids)
      .is('shipment_id', null)
      .select('id');

    if (
      bindItemsError ||
      !boundItems ||
      boundItems.length !== order_item_ids.length
    ) {
      console.error(
        '[POST /api/admin/shipments] Item binding conflict:',
        bindItemsError?.message ?? 'Partial concurrent binding'
      );
      await admin
        .from('order_items')
        .update({ shipment_id: null })
        .eq('shipment_id', createdShipment.id);
      await admin.from('shipments').delete().eq('id', createdShipment.id);

      return NextResponse.json(
        {
          error:
            'Sebagian item sudah dipaketkan secara bersamaan. Silakan segarkan halaman.',
        },
        { status: 409 }
      );
    }

    const defaultTemplate = buildShipmentStageTemplate('packed', {
      packageLabel: createdShipment.package_label,
      courierName: createdShipment.courier_name,
      trackingNumber: createdShipment.tracking_number,
      shippingCityName: order.shipping_city_name,
    });

    const { data: createdEvent, error: insertEventError } = await admin
      .from('shipment_events')
      .insert({
        shipment_id: createdShipment.id,
        status: 'packed',
        location: customLocation ?? defaultTemplate.location,
        description: customDescription ?? defaultTemplate.description,
        recorded_by: auth.adminUserId,
        event_time: nowIso,
      })
      .select('id, shipment_id, status, location, description, event_time')
      .single();

    if (insertEventError || !createdEvent) {
      console.error(
        '[POST /api/admin/shipments] Initial event insert error:',
        insertEventError?.message
      );
      await admin
        .from('order_items')
        .update({ shipment_id: null })
        .eq('shipment_id', createdShipment.id);
      await admin.from('shipments').delete().eq('id', createdShipment.id);

      return NextResponse.json(
        { error: 'Gagal mencatat log awal paket pengiriman.' },
        { status: 500 }
      );
    }

    let syncedOrderStatus: OrderStatus;
    try {
      syncedOrderStatus = await syncOrderStatusFromPackages(
        admin,
        order.id,
        order.status
      );
    } catch (syncError) {
      console.error(
        '[POST /api/admin/shipments] Order status sync error:',
        syncError
      );
      return NextResponse.json(
        { error: 'Paket dibuat, tetapi gagal menyinkronkan status pesanan.' },
        { status: 500 }
      );
    }

    return NextResponse.json(
      {
        data: {
          shipment: {
            ...createdShipment,
            events: [createdEvent],
          },
          assigned_item_ids: boundItems.map((b) => b.id),
          order_status: syncedOrderStatus,
        },
      },
      { status: 201 }
    );
  } catch (err) {
    console.error('[POST /api/admin/shipments] Unexpected error:', err);
    return NextResponse.json(
      { error: 'Terjadi kesalahan saat membuat paket pengiriman.' },
      { status: 500 }
    );
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const auth = await verifyAdminSession();
    if (!auth.ok) return auth.response;

    const bodyResult = await readBoundedJsonBody(request, { maxBytes: 8_192 });
    if (!bodyResult.ok) {
      return NextResponse.json(
        { error: bodyResult.error },
        { status: bodyResult.status }
      );
    }

    const parsed = advanceShipmentBodySchema.safeParse(bodyResult.data);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error:
            parsed.error.issues[0]?.message ??
            'Data pembaruan status pengiriman tidak valid.',
        },
        { status: 400 }
      );
    }

    const {
      shipment_id,
      next_status,
      location: customLocation,
      description: customDescription,
    } = parsed.data;

    const admin = createAdminClient();

    const { data: shipment, error: shipmentError } = await admin
      .from('shipments')
      .select(
        `
        id,
        order_id,
        package_label,
        courier_name,
        tracking_number,
        current_status,
        orders (
          id,
          status,
          shipping_city_name
        )
      `
      )
      .eq('id', shipment_id)
      .maybeSingle();

    if (shipmentError) {
      console.error(
        '[PATCH /api/admin/shipments] Shipment lookup error:',
        shipmentError.message
      );
      return NextResponse.json(
        { error: 'Gagal memeriksa paket pengiriman.' },
        { status: 500 }
      );
    }

    if (!shipment) {
      return NextResponse.json(
        { error: 'Paket pengiriman tidak ditemukan.' },
        { status: 404 }
      );
    }

    const expectedCurrentStatus = shipment.current_status;
    const allowedNext = NEXT_SHIPMENT_STATUS[expectedCurrentStatus];

    if (!allowedNext) {
      return NextResponse.json(
        { error: 'Paket ini sudah berstatus tiba di tujuan (delivered).' },
        { status: 409 }
      );
    }

    if (allowedNext !== next_status) {
      return NextResponse.json(
        {
          error: `Transisi status tidak sah: dari "${SHIPMENT_STAGE_META[expectedCurrentStatus].shortLabel}" wajib menuju "${SHIPMENT_STAGE_META[allowedNext].shortLabel}".`,
        },
        { status: 409 }
      );
    }

    const orderObj = Array.isArray(shipment.orders)
      ? shipment.orders[0]
      : shipment.orders;

    if (!orderObj) {
      return NextResponse.json(
        { error: 'Pesanan induk untuk paket ini tidak ditemukan.' },
        { status: 404 }
      );
    }

    const nowIso = new Date().toISOString();

    // Conditional update prevents double-click / concurrent stage jump race conditions
    const { data: updatedShipments, error: updateShipmentError } = await admin
      .from('shipments')
      .update({
        current_status: next_status,
        updated_at: nowIso,
      })
      .eq('id', shipment.id)
      .eq('current_status', expectedCurrentStatus)
      .select(
        'id, order_id, package_label, courier_name, tracking_number, current_status, estimated_delivery, created_at, updated_at'
      );

    if (updateShipmentError) {
      console.error(
        '[PATCH /api/admin/shipments] Shipment update error:',
        updateShipmentError.message
      );
      return NextResponse.json(
        { error: 'Gagal memperbarui status paket pengiriman.' },
        { status: 500 }
      );
    }

    if (!updatedShipments || updatedShipments.length === 0) {
      return NextResponse.json(
        {
          error:
            'Status paket telah berubah oleh permintaan lain. Silakan segarkan data.',
        },
        { status: 409 }
      );
    }

    const defaultTemplate = buildShipmentStageTemplate(next_status, {
      packageLabel: shipment.package_label,
      courierName: shipment.courier_name,
      trackingNumber: shipment.tracking_number,
      shippingCityName: orderObj.shipping_city_name,
    });

    const { data: createdEvent, error: eventError } = await admin
      .from('shipment_events')
      .insert({
        shipment_id: shipment.id,
        status: next_status,
        location: customLocation ?? defaultTemplate.location,
        description: customDescription ?? defaultTemplate.description,
        recorded_by: auth.adminUserId,
        event_time: nowIso,
      })
      .select('id, shipment_id, status, location, description, event_time')
      .single();

    if (eventError || !createdEvent) {
      console.error(
        '[PATCH /api/admin/shipments] Event insert error:',
        eventError?.message
      );
      // Best-effort revert shipment status if event logging failed
      await admin
        .from('shipments')
        .update({ current_status: expectedCurrentStatus })
        .eq('id', shipment.id)
        .eq('current_status', next_status);

      return NextResponse.json(
        { error: 'Gagal mencatat riwayat tahapan pengiriman.' },
        { status: 500 }
      );
    }

    let syncedOrderStatus: OrderStatus;
    try {
      syncedOrderStatus = await syncOrderStatusFromPackages(
        admin,
        shipment.order_id,
        orderObj.status
      );
    } catch (syncError) {
      console.error(
        '[PATCH /api/admin/shipments] Order status sync error:',
        syncError
      );
      return NextResponse.json(
        {
          error:
            'Status paket diperbarui, tetapi gagal menyinkronkan status pesanan induk.',
        },
        { status: 500 }
      );
    }

    return NextResponse.json(
      {
        data: {
          shipment: updatedShipments[0],
          event: createdEvent,
          order_status: syncedOrderStatus,
        },
      },
      { status: 200 }
    );
  } catch (err) {
    console.error('[PATCH /api/admin/shipments] Unexpected error:', err);
    return NextResponse.json(
      { error: 'Terjadi kesalahan saat memajukan tahapan pengiriman.' },
      { status: 500 }
    );
  }
}

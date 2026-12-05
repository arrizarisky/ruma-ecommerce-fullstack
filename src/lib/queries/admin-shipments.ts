import 'server-only';
import { createClient } from '@/lib/supabase/server';
import type { OrderStatus } from '@/types/database';
import type {
  AdminOrderFulfillmentDTO,
  AdminOrderItemSummaryDTO,
  PublicShipmentDTO,
  PublicShipmentEventDTO,
} from '@/types/tracking';

const ADMIN_FULFILLMENT_STATUSES: OrderStatus[] = [
  'paid',
  'processing',
  'partially_shipped',
  'shipped',
  'delivered',
  'completed',
];

/**
 * Loads paid and active fulfillment orders for `/admin/shipments` using
 * `server.ts` under PostgreSQL RLS (`public.is_admin()`).
 */
export async function getAdminFulfillmentOrders(): Promise<
  AdminOrderFulfillmentDTO[]
> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return [];
  }

  const { data: profile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .maybeSingle();

  if (profile?.role !== 'admin') {
    return [];
  }

  const { data, error } = await supabase
    .from('orders')
    .select(
      `
      id,
      order_code,
      status,
      grand_total,
      shipping_city_name,
      courier_service,
      created_at,
      updated_at,
      profiles (
        full_name
      ),
      payments (
        payment_type,
        transaction_status,
        paid_at
      ),
      order_items (
        id,
        shipment_id,
        product_id,
        variant_id,
        product_name_snapshot,
        variant_label_snapshot,
        unit_price_snapshot,
        quantity,
        include_assembly,
        product_variants (
          image_url,
          sku
        )
      ),
      shipments (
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
      )
    `
    )
    .in('status', ADMIN_FULFILLMENT_STATUSES)
    .order('created_at', { ascending: false })
    .limit(50);

  if (error) {
    console.error(
      '[queries/admin-shipments] Failed loading fulfillment orders:',
      error.message
    );
    return [];
  }

  return (data ?? []).map((row) => {
    const profileObj = Array.isArray(row.profiles)
      ? row.profiles[0]
      : row.profiles;
    const paymentObj = Array.isArray(row.payments)
      ? row.payments[0]
      : row.payments;

    const orderItems: AdminOrderItemSummaryDTO[] = (row.order_items ?? []).map(
      (item) => {
        const variantObj = Array.isArray(item.product_variants)
          ? item.product_variants[0]
          : item.product_variants;

        return {
          id: item.id,
          shipment_id: item.shipment_id,
          product_id: item.product_id,
          variant_id: item.variant_id,
          product_name_snapshot: item.product_name_snapshot,
          variant_label_snapshot: item.variant_label_snapshot,
          unit_price_snapshot: item.unit_price_snapshot,
          quantity: item.quantity,
          include_assembly: item.include_assembly,
          image_url: variantObj?.image_url ?? null,
          sku: variantObj?.sku ?? null,
        };
      }
    );

    const shipments: PublicShipmentDTO[] = [...(row.shipments ?? [])]
      .sort((a, b) => a.created_at.localeCompare(b.created_at))
      .map((shipment) => {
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

        return {
          id: shipment.id,
          package_label: shipment.package_label,
          courier_name: shipment.courier_name,
          tracking_number: shipment.tracking_number,
          current_status: shipment.current_status,
          estimated_delivery: shipment.estimated_delivery,
          created_at: shipment.created_at,
          updated_at: shipment.updated_at,
          events,
        };
      });

    return {
      id: row.id,
      order_code: row.order_code,
      status: row.status,
      grand_total: row.grand_total,
      shipping_city_name: row.shipping_city_name,
      courier_service: row.courier_service,
      customer_name: profileObj?.full_name?.trim() || 'Pelanggan RUMA',
      created_at: row.created_at,
      updated_at: row.updated_at,
      payment_type: paymentObj?.payment_type ?? null,
      payment_status: paymentObj?.transaction_status ?? null,
      paid_at: paymentObj?.paid_at ?? null,
      order_items: orderItems,
      shipments,
    };
  });
}

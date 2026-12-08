import 'server-only';
import type { SupabaseClient } from '@supabase/supabase-js';
import { extractInstallmentTermFromPayload } from '@/lib/midtrans';
import { parseShippingAddressSnapshot } from '@/lib/queries/account';
import type { AssemblyStep } from '@/types/catalog';
import type { Database, Json, ShipmentStatus } from '@/types/database';
import type {
  AuthenticatedOrderDetailDTO,
  AuthenticatedOrderItemDetailDTO,
  PublicShipmentDTO,
  PublicShipmentEventDTO,
  PublicTimelineEventDTO,
} from '@/types/tracking';

function parseAssemblySteps(json: Json | null | undefined): AssemblyStep[] {
  if (!Array.isArray(json)) return [];
  const steps: AssemblyStep[] = [];
  for (const entry of json) {
    if (entry && typeof entry === 'object' && !Array.isArray(entry)) {
      const obj = entry as Record<string, unknown>;
      const step = Number(obj.step);
      const title = typeof obj.title === 'string' ? obj.title : '';
      const instruction =
        typeof obj.instruction === 'string' ? obj.instruction : '';
      if (Number.isFinite(step) && title) {
        steps.push({ step, title, instruction });
      }
    }
  }
  return steps.sort((a, b) => a.step - b.step);
}

/**
 * Loads full authenticated order details strictly through RLS (`server.ts`, 0 `admin.ts`).
 * Decrypts `shipping_address_encrypted` only after RLS guarantees ownership or admin role,
 * extracts only `installmentTerm` server-side, and omits `payments.raw_webhook_payload`.
 */
export async function getAuthenticatedOrderDetailByCode(
  supabase: SupabaseClient<Database>,
  orderCode: string
): Promise<AuthenticatedOrderDetailDTO | null> {
  const { data, error } = await supabase
    .from('orders')
    .select(
      `
      id,
      order_code,
      user_id,
      status,
      subtotal,
      assembly_total,
      shipping_cost,
      promo_code,
      discount_amount,
      grand_total,
      shipping_address_encrypted,
      shipping_city_name,
      courier_service,
      created_at,
      updated_at,
      order_items (
        id,
        product_id,
        variant_id,
        shipment_id,
        product_name_snapshot,
        variant_label_snapshot,
        unit_price_snapshot,
        quantity,
        include_assembly,
        assembly_fee_snapshot,
        product_variants (
          image_url,
          length_cm,
          width_cm,
          height_cm,
          weight_gram,
          products (
            slug,
            assembly_manual_url,
            assembly_difficulty,
            assembly_steps
          )
        ),
        reviews (
          id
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
      ),
      payments (
        id,
        midtrans_transaction_id,
        snap_token,
        snap_redirect_url,
        payment_type,
        gross_amount,
        transaction_status,
        fraud_status,
        raw_webhook_payload,
        paid_at,
        updated_at
      )
    `
    )
    .eq('order_code', orderCode)
    .maybeSingle();

  if (error) {
    console.error(
      '[queries/orders] Failed loading order detail:',
      error.message
    );
    return null;
  }

  if (!data) {
    return null;
  }

  const rawShipments = [...(data.shipments ?? [])].sort((a, b) =>
    a.created_at.localeCompare(b.created_at)
  );

  const shipmentStatusById = new Map<string, ShipmentStatus>();
  const combinedEvents: PublicTimelineEventDTO[] = [];

  const shipments: PublicShipmentDTO[] = rawShipments.map((shipment) => {
    shipmentStatusById.set(shipment.id, shipment.current_status);

    const events: PublicShipmentEventDTO[] = [...(shipment.shipment_events ?? [])]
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
      combinedEvents.push({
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
      destination_city: data.shipping_city_name,
      created_at: shipment.created_at,
      updated_at: shipment.updated_at,
      events,
    };
  });

  combinedEvents.sort((a, b) => b.event_time.localeCompare(a.event_time));

  const isOrderDelivered =
    data.status === 'delivered' || data.status === 'completed';

  const orderItems: AuthenticatedOrderItemDetailDTO[] = (
    data.order_items ?? []
  ).map((item) => {
    const variantObj = Array.isArray(item.product_variants)
      ? item.product_variants[0]
      : item.product_variants;
    const productObj = variantObj?.products
      ? Array.isArray(variantObj.products)
        ? variantObj.products[0]
        : variantObj.products
      : null;
    const reviewList = Array.isArray(item.reviews)
      ? item.reviews
      : item.reviews
        ? [item.reviews]
        : [];

    const shipmentStatus = item.shipment_id
      ? shipmentStatusById.get(item.shipment_id)
      : undefined;
    const isItemDelivered =
      isOrderDelivered || shipmentStatus === 'delivered';

    return {
      id: item.id,
      product_id: item.product_id,
      variant_id: item.variant_id,
      shipment_id: item.shipment_id,
      product_name_snapshot: item.product_name_snapshot,
      product_slug: productObj?.slug ?? null,
      variant_label_snapshot: item.variant_label_snapshot,
      image_url: variantObj?.image_url ?? null,
      dimensions_cm: variantObj
        ? {
            length: variantObj.length_cm,
            width: variantObj.width_cm,
            height: variantObj.height_cm,
          }
        : null,
      weight_gram: variantObj?.weight_gram ?? null,
      unit_price_snapshot: item.unit_price_snapshot,
      quantity: item.quantity,
      include_assembly: item.include_assembly,
      assembly_fee_snapshot: item.assembly_fee_snapshot,
      is_delivered: isItemDelivered,
      has_review: reviewList.length > 0,
      assembly_manual_url: isItemDelivered
        ? productObj?.assembly_manual_url ?? null
        : null,
      assembly_difficulty: isItemDelivered
        ? productObj?.assembly_difficulty ?? null
        : null,
      assembly_steps: isItemDelivered
        ? parseAssemblySteps(productObj?.assembly_steps)
        : [],
    };
  });

  const paymentRow = Array.isArray(data.payments)
    ? data.payments[0]
    : data.payments;

  return {
    id: data.id,
    order_code: data.order_code,
    status: data.status,
    subtotal: data.subtotal,
    assembly_total: data.assembly_total,
    shipping_cost: data.shipping_cost,
    promo_code: data.promo_code ?? null,
    discount_amount: data.discount_amount ?? 0,
    grand_total: data.grand_total,
    shipping_city_name: data.shipping_city_name,
    shipping_address: parseShippingAddressSnapshot(
      data.shipping_address_encrypted,
      data.shipping_city_name
    ),
    courier_service: data.courier_service,
    created_at: data.created_at,
    updated_at: data.updated_at,
    order_items: orderItems,
    shipments,
    shipment_events: combinedEvents,
    payment: paymentRow
      ? {
          id: paymentRow.id,
          midtrans_transaction_id: paymentRow.midtrans_transaction_id,
          snap_token: paymentRow.snap_token,
          snap_redirect_url: paymentRow.snap_redirect_url,
          payment_type: paymentRow.payment_type,
          gross_amount: paymentRow.gross_amount,
          transaction_status: paymentRow.transaction_status,
          fraud_status: paymentRow.fraud_status,
          installmentTerm: extractInstallmentTermFromPayload(
            paymentRow.raw_webhook_payload
          ),
          paid_at: paymentRow.paid_at,
          updated_at: paymentRow.updated_at,
        }
      : null,
  };
}

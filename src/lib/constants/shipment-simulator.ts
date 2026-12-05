import type { OrderStatus, ShipmentStatus } from '@/types/database';

export const SHIPMENT_STATUS_ORDER: readonly ShipmentStatus[] = [
  'packed',
  'picked_up',
  'in_transit',
  'out_for_delivery',
  'delivered',
] as const;

export const NEXT_SHIPMENT_STATUS: Record<
  ShipmentStatus,
  ShipmentStatus | null
> = {
  packed: 'picked_up',
  picked_up: 'in_transit',
  in_transit: 'out_for_delivery',
  out_for_delivery: 'delivered',
  delivered: null,
};

export interface ShipmentStageMeta {
  status: ShipmentStatus;
  label: string;
  shortLabel: string;
  actionLabel: string;
}

export const SHIPMENT_STAGE_META: Record<ShipmentStatus, ShipmentStageMeta> = {
  packed: {
    status: 'packed',
    label: 'Dikemas di Gudang',
    shortLabel: 'Dikemas',
    actionLabel: 'Buat & Kemas Paket',
  },
  picked_up: {
    status: 'picked_up',
    label: 'Dijemput Kurir Kargo',
    shortLabel: 'Dijemput',
    actionLabel: 'Simulasikan Dijemput Kurir',
  },
  in_transit: {
    status: 'in_transit',
    label: 'Dalam Perjalanan Transit',
    shortLabel: 'Transit',
    actionLabel: 'Simulasikan Dalam Transit',
  },
  out_for_delivery: {
    status: 'out_for_delivery',
    label: 'Sedang Diantar ke Alamat',
    shortLabel: 'Diantar',
    actionLabel: 'Simulasikan Sedang Diantar',
  },
  delivered: {
    status: 'delivered',
    label: 'Tiba di Tujuan',
    shortLabel: 'Tiba',
    actionLabel: 'Simulasikan Paket Tiba',
  },
};

export interface ShipmentTemplateContext {
  packageLabel: string;
  courierName: string;
  trackingNumber: string;
  shippingCityName: string;
}

/**
 * Generates non-PII Indonesian logistics milestone text per courier stage.
 * Intentionally omits recipient name, phone number, and street address
 * because `shipment_events` are returned by public `POST /api/track`.
 */
export function buildShipmentStageTemplate(
  status: ShipmentStatus,
  ctx: ShipmentTemplateContext
): { location: string; description: string } {
  const pkg = ctx.packageLabel.trim() || 'Paket Kargo';
  const courier = ctx.courierName.trim() || 'Kurir Kargo RUMA';
  const resi = ctx.trackingNumber.trim();
  const city = ctx.shippingCityName.trim() || 'Kota Tujuan';

  switch (status) {
    case 'packed':
      return {
        location: 'Warehouse Pusat RUMA, Tangerang',
        description: `${pkg} telah lulus QC peti kayu pelindung dan siap diserahkan kepada armada ${courier} (Resi: ${resi}).`,
      };
    case 'picked_up':
      return {
        location: `Hub Kargo ${courier}, Tangerang`,
        description: `${pkg} telah dijemput oleh armada ${courier} dari gudang RUMA menuju fasilitas sortir utama.`,
      };
    case 'in_transit':
      return {
        location: `Hub Sortir Kargo ${city}`,
        description: `${pkg} sedang dalam perjalanan antarkota menuju hub distribusi wilayah ${city}.`,
      };
    case 'out_for_delivery':
      return {
        location: `Armada Pengantaran ${city}`,
        description: `Kurir ${courier} sedang mengantarkan ${pkg} menuju titik pengantaran di wilayah ${city}.`,
      };
    case 'delivered':
      return {
        location: city,
        description: `${pkg} telah tiba dan diterima dengan baik di wilayah tujuan (${city}).`,
      };
  }
}

/**
 * Computes authoritative `orders.status` from its `order_items` and `shipments`:
 * 1. All items assigned & all shipments `delivered` -> `delivered`
 * 2. Some items still unassigned while >= 1 shipment exists -> `partially_shipped`
 * 3. All items assigned & all shipments `packed` -> `processing`
 * 4. All items assigned & mixed stages (some `packed` or partial `delivered`) -> `partially_shipped`
 * 5. All items assigned & all shipments in transit stages (`picked_up`..`out_for_delivery`) -> `shipped`
 */
export function deriveOrderStatusFromShipments(
  orderItems: ReadonlyArray<{ shipment_id: string | null }>,
  shipments: ReadonlyArray<{ current_status: ShipmentStatus }>,
  fallbackStatus: OrderStatus = 'paid'
): OrderStatus {
  if (shipments.length === 0) {
    return fallbackStatus;
  }

  const unassignedItemsCount = orderItems.filter(
    (item) => item.shipment_id === null
  ).length;

  if (unassignedItemsCount > 0) {
    return 'partially_shipped';
  }

  const allDelivered = shipments.every(
    (shipment) => shipment.current_status === 'delivered'
  );
  if (allDelivered) {
    return 'delivered';
  }

  const allPacked = shipments.every(
    (shipment) => shipment.current_status === 'packed'
  );
  if (allPacked) {
    return 'processing';
  }

  const anyPacked = shipments.some(
    (shipment) => shipment.current_status === 'packed'
  );
  const anyDelivered = shipments.some(
    (shipment) => shipment.current_status === 'delivered'
  );

  if (anyPacked || anyDelivered) {
    return 'partially_shipped';
  }

  return 'shipped';
}

export function getShipmentStepIndex(status: ShipmentStatus): number {
  const idx = SHIPMENT_STATUS_ORDER.indexOf(status);
  return idx === -1 ? 0 : idx;
}

/**
 * Suggests a realistic carrier tracking code for admin 1-click simulation.
 */
export function generateSuggestedTrackingNumber(
  orderCode: string,
  courierName: string,
  packageSequence: number
): string {
  const upperCourier = courierName.toUpperCase();
  let prefix = 'RMA';
  if (upperCourier.includes('JNE') || upperCourier.includes('JTR')) {
    prefix = 'JTR';
  } else if (upperCourier.includes('SICEPAT') || upperCourier.includes('GOKIL')) {
    prefix = 'GKL';
  } else if (upperCourier.includes('J&T') || upperCourier.includes('JNT')) {
    prefix = 'JTC';
  } else if (upperCourier.includes('ARMADA') || upperCourier.includes('RUMA')) {
    prefix = 'RMA';
  }

  const cleanOrderSuffix = orderCode.replace(/^RUMA-/i, '').replace(/[^A-Z0-9-]/gi, '').toUpperCase();
  return `${prefix}-${cleanOrderSuffix}-K${Math.max(1, packageSequence)}`;
}

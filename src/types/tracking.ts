import type { ShippingAddressSnapshot } from '@/types/account';
import type { AssemblyStep } from '@/types/catalog';
import type { OrderStatus, ShipmentStatus } from '@/types/database';

export interface PublicShipmentEventDTO {
  id: string;
  shipment_id: string;
  status: string;
  location: string;
  description: string;
  event_time: string;
}

export interface PublicTimelineEventDTO extends PublicShipmentEventDTO {
  package_label: string;
  tracking_number: string;
  courier_name: string;
}

export interface PublicShipmentDTO {
  id: string;
  package_label: string;
  courier_name: string;
  tracking_number: string;
  current_status: ShipmentStatus;
  estimated_delivery: string | null;
  destination_city?: string;
  created_at: string;
  updated_at: string;
  events: PublicShipmentEventDTO[];
}

export interface PublicTrackedOrderItemDTO {
  id: string;
  product_name_snapshot: string;
  variant_label_snapshot: string;
  quantity: number;
  shipment_id: string | null;
  image_url: string | null;
}

/**
 * Strictly non-PII response contract for `POST /api/track`.
 * Never includes address, phone, recipient name, email, user_id, or payment payload.
 */
export interface PublicTrackedOrderDTO {
  order_code: string;
  status: OrderStatus;
  courier_service: string;
  created_at: string;
  items: PublicTrackedOrderItemDTO[];
  shipments: PublicShipmentDTO[];
  shipment_events: PublicTimelineEventDTO[];
}

export interface AuthenticatedOrderItemDetailDTO {
  id: string;
  product_id: string;
  variant_id: string;
  shipment_id: string | null;
  product_name_snapshot: string;
  product_slug: string | null;
  variant_label_snapshot: string;
  image_url: string | null;
  dimensions_cm: {
    length: number;
    width: number;
    height: number;
  } | null;
  weight_gram: number | null;
  unit_price_snapshot: number;
  quantity: number;
  include_assembly: boolean;
  assembly_fee_snapshot: number;
  is_delivered: boolean;
  has_review: boolean;
  assembly_manual_url: string | null;
  assembly_difficulty: string | null;
  assembly_steps: AssemblyStep[];
}

export interface AuthenticatedPaymentSummaryDTO {
  id: string;
  midtrans_transaction_id: string | null;
  snap_token: string | null;
  snap_redirect_url: string | null;
  payment_type: string | null;
  gross_amount: number;
  transaction_status: string;
  fraud_status: string | null;
  installmentTerm?: string | null;
  paid_at: string | null;
  updated_at: string;
}

export interface AuthenticatedOrderDetailDTO {
  id: string;
  order_code: string;
  status: OrderStatus;
  subtotal: number;
  assembly_total: number;
  shipping_cost: number;
  promo_code: string | null;
  discount_amount: number;
  grand_total: number;
  shipping_city_name: string;
  shipping_address: ShippingAddressSnapshot | null;
  courier_service: string;
  created_at: string;
  updated_at: string;
  order_items: AuthenticatedOrderItemDetailDTO[];
  shipments: PublicShipmentDTO[];
  shipment_events: PublicTimelineEventDTO[];
  payment: AuthenticatedPaymentSummaryDTO | null;
}

export interface AdminOrderItemSummaryDTO {
  id: string;
  shipment_id: string | null;
  product_id: string;
  variant_id: string;
  product_name_snapshot: string;
  variant_label_snapshot: string;
  unit_price_snapshot: number;
  quantity: number;
  include_assembly: boolean;
  image_url: string | null;
  sku: string | null;
}

export interface AdminOrderFulfillmentDTO {
  id: string;
  order_code: string;
  status: OrderStatus;
  grand_total: number;
  shipping_city_name: string;
  courier_service: string;
  customer_name: string;
  created_at: string;
  updated_at: string;
  payment_type: string | null;
  payment_status: string | null;
  paid_at: string | null;
  order_items: AdminOrderItemSummaryDTO[];
  shipments: PublicShipmentDTO[];
}

import type { ClaimStatus, ClaimType, OrderStatus } from '@/types/database';

export interface AdminClaimOrderItemSummary {
  id: string;
  product_name_snapshot: string;
  variant_label_snapshot: string;
  quantity: number;
  unit_price_snapshot: number;
}

export interface AdminWarrantyClaimDTO {
  id: string;
  order_id: string;
  order_code: string;
  order_status: OrderStatus;
  order_grand_total: number;
  shipping_city_name: string;
  customer_name: string;
  claim_type: ClaimType;
  reason: string;
  has_evidence_video: boolean;
  status: ClaimStatus;
  admin_notes: string | null;
  created_at: string;
  updated_at: string;
  order_items: AdminClaimOrderItemSummary[];
}

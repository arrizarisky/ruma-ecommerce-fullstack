import type { PromoDiscountType } from './database';

export interface PromoValidateSuccessResponse {
  valid: true;
  code: string;
  title: string;
  discountType: PromoDiscountType;
  discountValue: number;
  discountAmount: number;
}

export interface AppliedPromoState {
  code: string;
  title: string;
  discountType: PromoDiscountType;
  discountValue: number;
  discountAmount: number;
}

export interface AvailablePromoVoucherDTO {
  id: string;
  code: string;
  title: string;
  description: string | null;
  discountType: PromoDiscountType;
  discountValue: number;
  maxDiscountAmount: number | null;
  minPurchaseAmount: number;
  newUserOnly: boolean;
  expiresAt: string | null;
}

export interface AdminPromoDTO {
  id: string;
  code: string;
  title: string;
  description: string | null;
  discount_type: PromoDiscountType;
  discount_value: number;
  max_discount_amount: number | null;
  min_purchase_amount: number;
  usage_limit: number | null;
  used_count: number;
  per_user_limit: number;
  new_user_only: boolean;
  starts_at: string;
  expires_at: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

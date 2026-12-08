export interface CheckoutTotals {
  subtotal: number;
  assembly_total: number;
  shipping_cost: number;
  discount_amount: number;
  promo_code: string | null;
  grand_total: number;
}

export interface CheckoutSuccessResponse {
  order_code: string;
  snap_token: string;
  snap_redirect_url: string;
  totals: CheckoutTotals;
}

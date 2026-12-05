export interface CheckoutTotals {
  subtotal: number;
  assembly_total: number;
  shipping_cost: number;
  grand_total: number;
}

export interface CheckoutSuccessResponse {
  order_code: string;
  snap_token: string;
  snap_redirect_url: string;
  totals: CheckoutTotals;
}

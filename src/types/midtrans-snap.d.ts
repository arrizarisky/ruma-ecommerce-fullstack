export interface MidtransSnapPayResult {
  status_code?: string;
  status_message?: string;
  transaction_id?: string;
  order_id?: string;
  gross_amount?: string;
  payment_type?: string;
  transaction_time?: string;
  transaction_status?: string;
  fraud_status?: string;
  finish_redirect_url?: string;
}

export interface MidtransSnapPayCallbacks {
  onSuccess?: (result: MidtransSnapPayResult) => void;
  onPending?: (result: MidtransSnapPayResult) => void;
  onError?: (result: MidtransSnapPayResult) => void;
  onClose?: () => void;
}

export interface MidtransSnapGlobal {
  pay: (snapToken: string, callbacks?: MidtransSnapPayCallbacks) => void;
}

declare global {
  interface Window {
    snap?: MidtransSnapGlobal;
  }
}

export {};

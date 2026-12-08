import 'server-only';
import { createHash, randomBytes, timingSafeEqual } from 'node:crypto';
import { z } from 'zod';
import { getSiteUrl } from '@/lib/site-url';

const SNAP_TRANSACTIONS_URL =
  'https://app.sandbox.midtrans.com/snap/v1/transactions';
const ORDER_CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // 32 chars -> mask 31 (zero bias)

export class MidtransApiError extends Error {
  statusCode: number;

  constructor(message: string, statusCode = 502) {
    super(message);
    this.name = 'MidtransApiError';
    this.statusCode = statusCode;
  }
}

export type MidtransInstallmentTerm = 3 | 6 | 12;

export const MIDTRANS_INSTALLMENT_MIN_AMOUNT = 500_000;
export const MIDTRANS_INSTALLMENT_TERMS: MidtransInstallmentTerm[] = [3, 6, 12];

export interface SnapInstallmentConfig {
  required: false;
  terms: {
    bca: MidtransInstallmentTerm[];
    bni: MidtransInstallmentTerm[];
    mandiri: MidtransInstallmentTerm[];
    bri: MidtransInstallmentTerm[];
    cimb: MidtransInstallmentTerm[];
    maybank: MidtransInstallmentTerm[];
    offline: MidtransInstallmentTerm[];
  };
}

export interface SnapItemDetail {
  id: string;
  price: number;
  quantity: number;
  name: string;
}

export interface SnapTransactionPayload {
  transaction_details: {
    order_id: string;
    gross_amount: number;
  };
  item_details?: SnapItemDetail[];
  customer_details: {
    first_name: string;
    email?: string;
    phone?: string;
  };
  credit_card: {
    secure: true;
    installment?: SnapInstallmentConfig;
  };
  expiry: {
    unit: 'hours';
    duration: 24;
  };
  callbacks: {
    finish: string;
  };
}

export interface BuildSnapPayloadInput {
  orderCode: string;
  grandTotal: number;
  shippingCost: number;
  courierLabel: string;
  discountAmount?: number;
  promoCode?: string | null;
  promoTitle?: string | null;
  customerName: string;
  customerEmail?: string;
  customerPhone?: string;
  orderItems: {
    variant_id: string;
    product_name_snapshot: string;
    variant_label_snapshot: string;
    unit_price_snapshot: number;
    quantity: number;
    include_assembly: boolean;
    assembly_fee_snapshot: number;
  }[];
}

const snapCreateResponseSchema = z.object({
  token: z.string().min(1),
  redirect_url: z.url(),
});

function getServerKey(): string {
  const key = process.env.MIDTRANS_SERVER_KEY?.trim();
  if (!key) {
    throw new Error('MIDTRANS_SERVER_KEY is not configured');
  }
  return key;
}

function getSignatureSecretKey(): string {
  const signatureKey = process.env.MIDTRANS_SIGNATURE_SECRET_KEY?.trim();
  if (signatureKey) {
    return signatureKey;
  }
  return getServerKey();
}

function getSiteOrigin(): string {
  return getSiteUrl();
}

function truncateMidtransName(value: string, maxLength = 50): string {
  const clean = value.replace(/\s+/g, ' ').trim();
  if (clean.length <= maxLength) return clean;
  return `${clean.slice(0, maxLength - 1)}…`;
}

/**
 * Generates non-sequential order code `RUMA-YYYY-XXXXXX` using `crypto.randomBytes`.
 */
export function generateOrderCode(now = new Date()): string {
  const year = new Intl.DateTimeFormat('en', {
    timeZone: 'Asia/Jakarta',
    year: 'numeric',
  }).format(now);
  const bytes = randomBytes(6);
  const suffix = Array.from(
    bytes,
    (byte) => ORDER_CODE_ALPHABET[byte & 31]
  ).join('');
  return `RUMA-${year}-${suffix}`;
}

export function computeMidtransSignature(
  orderId: string,
  statusCode: string,
  grossAmount: string
): string {
  return createHash('sha512')
    .update(
      `${orderId}${statusCode}${grossAmount}${getSignatureSecretKey()}`,
      'utf8'
    )
    .digest('hex');
}

/**
 * Verifies Midtrans webhook signature:
 * `SHA-512(order_id + status_code + gross_amount + SignatureSecret)` via `crypto.timingSafeEqual`.
 */
export function verifyMidtransSignature(
  orderId: string,
  statusCode: string,
  grossAmount: string,
  signatureKey: string
): boolean {
  if (!/^[0-9a-f]{128}$/i.test(signatureKey)) {
    return false;
  }

  const expected = createHash('sha512')
    .update(
      `${orderId}${statusCode}${grossAmount}${getSignatureSecretKey()}`,
      'utf8'
    )
    .digest();
  const received = Buffer.from(signatureKey, 'hex');

  if (received.length !== expected.length) {
    return false;
  }

  return timingSafeEqual(expected, received);
}

export function buildSnapPayload(
  input: BuildSnapPayloadInput
): SnapTransactionPayload {
  const itemDetails: SnapItemDetail[] = [];

  for (const item of input.orderItems) {
    itemDetails.push({
      id: item.variant_id.slice(0, 50),
      price: item.unit_price_snapshot,
      quantity: item.quantity,
      name: truncateMidtransName(
        `${item.product_name_snapshot} (${item.variant_label_snapshot})`
      ),
    });

    if (item.include_assembly && item.assembly_fee_snapshot > 0) {
      itemDetails.push({
        id: `asm-${item.variant_id}`.slice(0, 50),
        price: item.assembly_fee_snapshot,
        quantity: item.quantity,
        name: truncateMidtransName(
          `Jasa Rakit: ${item.product_name_snapshot}`
        ),
      });
    }
  }

  if (input.shippingCost > 0) {
    itemDetails.push({
      id: 'SHIPPING-CARGO',
      price: input.shippingCost,
      quantity: 1,
      name: truncateMidtransName(`Kargo: ${input.courierLabel}`),
    });
  }

  if (
    typeof input.discountAmount === 'number' &&
    input.discountAmount > 0 &&
    input.promoCode
  ) {
    itemDetails.push({
      id: `PROMO-${input.promoCode}`.slice(0, 50),
      name: truncateMidtransName(
        input.promoTitle?.trim() || `Diskon Promo ${input.promoCode}`
      ),
      price: -Math.round(input.discountAmount),
      quantity: 1,
    });
  }

  const itemsSum = itemDetails.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );

  const siteOrigin = getSiteOrigin();
  const finishUrl = `${siteOrigin}/account?tab=orders&order=${encodeURIComponent(
    input.orderCode
  )}`;

  return {
    transaction_details: {
      order_id: input.orderCode,
      gross_amount: input.grandTotal,
    },
    ...(itemsSum === input.grandTotal && itemDetails.length > 0
      ? { item_details: itemDetails }
      : {}),
    customer_details: {
      first_name:
        truncateMidtransName(input.customerName || 'Pelanggan RUMA', 255) ||
        'Pelanggan RUMA',
      ...(input.customerEmail ? { email: input.customerEmail } : {}),
      ...(input.customerPhone
        ? { phone: input.customerPhone.slice(0, 255) }
        : {}),
    },
    credit_card: {
      secure: true,
      ...(input.grandTotal >= MIDTRANS_INSTALLMENT_MIN_AMOUNT
        ? {
            installment: {
              required: false,
              terms: {
                bca: [...MIDTRANS_INSTALLMENT_TERMS],
                bni: [...MIDTRANS_INSTALLMENT_TERMS],
                mandiri: [...MIDTRANS_INSTALLMENT_TERMS],
                bri: [...MIDTRANS_INSTALLMENT_TERMS],
                cimb: [...MIDTRANS_INSTALLMENT_TERMS],
                maybank: [...MIDTRANS_INSTALLMENT_TERMS],
                offline: [...MIDTRANS_INSTALLMENT_TERMS],
              },
            },
          }
        : {}),
    },
    expiry: {
      unit: 'hours',
      duration: 24,
    },
    callbacks: {
      finish: finishUrl,
    },
  };
}

/**
 * Safely extracts Midtrans `installment_term` (e.g. "3", "6", "12") from
 * persisted `payments.raw_webhook_payload` without exposing raw webhook data.
 */
export function extractInstallmentTermFromPayload(
  rawPayload: unknown
): string | null {
  if (!rawPayload || typeof rawPayload !== 'object' || Array.isArray(rawPayload)) {
    return null;
  }

  const rawTerm = (rawPayload as Record<string, unknown>).installment_term;
  if (typeof rawTerm === 'number' && Number.isInteger(rawTerm) && rawTerm > 0) {
    return String(rawTerm);
  }

  if (typeof rawTerm === 'string') {
    const trimmed = rawTerm.trim();
    if (/^[1-9]\d{0,2}$/.test(trimmed)) {
      return trimmed;
    }
  }

  return null;
}

export async function createSnapTransaction(
  payload: SnapTransactionPayload
): Promise<{ token: string; redirect_url: string }> {
  const serverKey = getServerKey();
  const basicToken = Buffer.from(`${serverKey}:`, 'utf8').toString('base64');

  let response: Response;
  try {
    response = await fetch(SNAP_TRANSACTIONS_URL, {
      method: 'POST',
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/json',
        Authorization: `Basic ${basicToken}`,
      },
      body: JSON.stringify(payload),
      cache: 'no-store',
      signal: AbortSignal.timeout(10_000),
    });
  } catch (err) {
    console.error(
      '[midtrans] Snap API network error:',
      err instanceof Error ? err.message : 'unknown'
    );
    throw new MidtransApiError(
      'Gagal terhubung ke gateway pembayaran Midtrans Sandbox.'
    );
  }

  let json: unknown;
  try {
    json = await response.json();
  } catch {
    throw new MidtransApiError(
      'Respons gateway pembayaran tidak dapat diproses.',
      response.status || 502
    );
  }

  if (!response.ok) {
    const errorDetail =
      json &&
      typeof json === 'object' &&
      'error_messages' in json &&
      Array.isArray((json as { error_messages?: unknown }).error_messages)
        ? (json as { error_messages: unknown[] }).error_messages.join('; ')
        : `HTTP ${response.status}`;

    console.error(
      `[midtrans] Snap API error (${response.status}) for ${payload.transaction_details.order_id}: ${errorDetail}`
    );
    throw new MidtransApiError(
      'Gateway pembayaran Midtrans menolak permintaan transaksi.',
      response.status
    );
  }

  const parsed = snapCreateResponseSchema.safeParse(json);
  if (!parsed.success) {
    console.error('[midtrans] Unexpected Snap response shape');
    throw new MidtransApiError('Respons token pembayaran Midtrans tidak valid.');
  }

  return parsed.data;
}

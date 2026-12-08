import { z } from 'zod';
import { MAX_CART_QUANTITY_PER_VARIANT } from '@/lib/validators/cart';
import { MAX_CHECKOUT_ITEMS } from '@/lib/validators/checkout';

export const buyNowItemSchema = z.strictObject({
  variantId: z.uuid({ error: 'ID varian produk tidak valid.' }),
  quantity: z
    .number()
    .int()
    .min(1, { error: 'Kuantitas minimal 1 unit.' })
    .max(MAX_CART_QUANTITY_PER_VARIANT, {
      error: `Kuantitas maksimal ${MAX_CART_QUANTITY_PER_VARIANT} unit per varian.`,
    }),
  includeAssembly: z.boolean(),
});

export const buyNowItemsSchema = z
  .array(buyNowItemSchema)
  .min(1, { error: 'Minimal 1 item diperlukan untuk Beli Sekarang.' })
  .max(MAX_CHECKOUT_ITEMS, {
    error: `Maksimal ${MAX_CHECKOUT_ITEMS} jenis varian dalam satu pesanan.`,
  })
  .refine(
    (items) => new Set(items.map((item) => item.variantId)).size === items.length,
    { error: 'Terdapat varian produk duplikat.' }
  );

export type BuyNowItem = z.infer<typeof buyNowItemSchema>;

export interface BuyNowItemInput {
  variantId: string;
  quantity?: number;
  includeAssembly?: boolean;
}

export type BuyNowParseResult =
  | { isBuyNow: false; items: null }
  | { isBuyNow: true; items: BuyNowItem[] | null };

function normalizeSingleParam(
  raw: string | string[] | undefined
): string | null {
  const val = Array.isArray(raw) ? raw[0] : raw;
  if (typeof val !== 'string') return null;
  const trimmed = val.trim();
  return trimmed.length > 0 ? trimmed : null;
}

/**
 * Serializes one or more items into `/checkout?mode=buy_now&items=<variantId>:<qty>:<0|1>,...`
 */
export function serializeBuyNowItems(items: BuyNowItemInput[]): string {
  return items
    .map((item) => {
      const qty = Math.min(
        MAX_CART_QUANTITY_PER_VARIANT,
        Math.max(1, Math.trunc(item.quantity ?? 1))
      );
      const asmFlag = item.includeAssembly ? '1' : '0';
      return `${item.variantId}:${qty}:${asmFlag}`;
    })
    .join(',');
}

/**
 * Builds the canonical Direct Buy Now checkout URL without touching `cart_items`.
 */
export function buildBuyNowUrl(
  items: BuyNowItemInput[],
  promoCode?: string | null
): string {
  const params = new URLSearchParams();
  params.set('mode', 'buy_now');
  params.set('items', serializeBuyNowItems(items));
  if (promoCode && promoCode.trim().length > 0) {
    params.set('promo', promoCode.trim().toUpperCase());
  }
  return `/checkout?${params.toString()}`;
}

/**
 * Parses and validates `items` query parameter (`<uuid>:<qty>:<0|1>,...`) with Zod v4.
 * Returns `null` if malformed, out-of-range, or containing duplicate variants.
 */
export function parseBuyNowItemsParam(
  rawItems: string | string[] | undefined
): BuyNowItem[] | null {
  const normalized = normalizeSingleParam(rawItems);
  if (!normalized) return null;

  const rawTokens = normalized
    .split(',')
    .map((token) => token.trim())
    .filter((token) => token.length > 0);

  if (rawTokens.length === 0 || rawTokens.length > MAX_CHECKOUT_ITEMS) {
    return null;
  }

  const parsedCandidates: unknown[] = [];
  for (const token of rawTokens) {
    const parts = token.split(':');
    if (parts.length !== 3) {
      return null;
    }
    const [variantId, qtyRaw, assemblyRaw] = parts;
    if (!/^\d+$/.test(qtyRaw)) {
      return null;
    }
    if (assemblyRaw !== '0' && assemblyRaw !== '1') {
      return null;
    }

    parsedCandidates.push({
      variantId,
      quantity: Number.parseInt(qtyRaw, 10),
      includeAssembly: assemblyRaw === '1',
    });
  }

  const result = buyNowItemsSchema.safeParse(parsedCandidates);
  return result.success ? result.data : null;
}

/**
 * Inspects Next.js `searchParams` for Direct Buy Now mode.
 */
export function parseBuyNowSearchParams(searchParams: {
  mode?: string | string[];
  items?: string | string[];
}): BuyNowParseResult {
  const mode = normalizeSingleParam(searchParams.mode);
  if (mode !== 'buy_now') {
    return { isBuyNow: false, items: null };
  }

  return {
    isBuyNow: true,
    items: parseBuyNowItemsParam(searchParams.items),
  };
}

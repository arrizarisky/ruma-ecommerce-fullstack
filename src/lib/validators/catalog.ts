import { z } from 'zod';
import type { CatalogFilterParams } from '@/types/catalog';

export type RawSearchParams = Record<string, string | string[] | undefined>;

/**
 * Normalizes Next.js `searchParams` or `URLSearchParams` into a plain object,
 * discarding empty strings so optional Zod numeric/boolean schemas do not coerce `""`.
 */
export function cleanSearchParams(
  raw: RawSearchParams | URLSearchParams
): Record<string, string | string[]> {
  const result: Record<string, string | string[]> = {};

  if (raw instanceof URLSearchParams) {
    for (const key of new Set(raw.keys())) {
      const all = raw
        .getAll(key)
        .map((v) => v.trim())
        .filter((v) => v.length > 0);
      if (all.length === 1) {
        result[key] = all[0];
      } else if (all.length > 1) {
        result[key] = all;
      }
    }
    return result;
  }

  for (const [key, value] of Object.entries(raw)) {
    if (typeof value === 'string') {
      const trimmed = value.trim();
      if (trimmed.length > 0) {
        result[key] = trimmed;
      }
    } else if (Array.isArray(value)) {
      const cleaned = value.map((v) => v.trim()).filter((v) => v.length > 0);
      if (cleaned.length === 1) {
        result[key] = cleaned[0];
      } else if (cleaned.length > 1) {
        result[key] = cleaned;
      }
    }
  }

  return result;
}

const firstString = (value: string | string[] | undefined): string | undefined =>
  Array.isArray(value) ? value[0] : value;

const commaOrArrayStrings = z
  .union([z.string(), z.array(z.string())])
  .transform((val) => {
    const items = Array.isArray(val) ? val : val.split(',');
    return items
      .map((item) => item.trim())
      .filter((item) => item.length > 0)
      .slice(0, 10);
  });

const optionalDimensionCm = z
  .union([z.string(), z.array(z.string())])
  .transform((val) => Number(firstString(val)))
  .pipe(z.number().int().min(10).max(500))
  .optional();

const optionalPriceIdr = z
  .union([z.string(), z.array(z.string())])
  .transform((val) => Number(firstString(val)))
  .pipe(z.number().int().min(0).max(100_000_000))
  .optional();

const optionalBooleanFlag = z
  .union([z.string(), z.array(z.string())])
  .transform((val) => {
    const first = firstString(val)?.toLowerCase();
    if (first === 'true' || first === '1') return true;
    if (first === 'false' || first === '0') return false;
    return undefined;
  })
  .optional();

/**
 * Page-level searchParams schemas: ignore unknown tracking params (e.g. utm_source, ref)
 * so SSR pages never crash on external referral links.
 */
export const homeSearchParamsSchema = z.object({
  view: z
    .union([z.string(), z.array(z.string())])
    .transform(firstString)
    .pipe(z.enum(['rooms']))
    .optional(),
  room: z
    .union([z.string(), z.array(z.string())])
    .transform(firstString)
    .pipe(z.string().min(1).max(60))
    .optional(),
});

export const catalogSearchParamsSchema = z.object({
  q: z
    .union([z.string(), z.array(z.string())])
    .transform(firstString)
    .pipe(z.string().max(120))
    .optional(),
  category: z
    .union([z.string(), z.array(z.string())])
    .transform(firstString)
    .pipe(z.string().max(80))
    .optional(),
  room: z
    .union([z.string(), z.array(z.string())])
    .transform(firstString)
    .pipe(z.string().max(80))
    .optional(),
  maxLength: optionalDimensionCm,
  maxWidth: optionalDimensionCm,
  maxHeight: optionalDimensionCm,
  minPrice: optionalPriceIdr,
  maxPrice: optionalPriceIdr,
  color: z
    .union([z.string(), z.array(z.string())])
    .transform(firstString)
    .pipe(z.string().max(60))
    .optional(),
  materials: commaOrArrayStrings.optional(),
  availability: z
    .union([z.string(), z.array(z.string())])
    .transform(firstString)
    .pipe(z.enum(['all', 'in-stock', 'out-of-stock']))
    .optional(),
  spaceSaver: optionalBooleanFlag,
  assembly: optionalBooleanFlag,
  sort: z
    .union([z.string(), z.array(z.string())])
    .transform(firstString)
    .pipe(
      z.enum([
        'default',
        'price-asc',
        'price-desc',
        'rating',
        'discount',
        'newest',
      ])
    )
    .optional(),
  page: z
    .union([z.string(), z.array(z.string())])
    .transform((val) => Number(firstString(val)))
    .pipe(z.number().int().min(1).max(100))
    .optional(),
  filter: z
    .union([z.string(), z.array(z.string())])
    .transform(firstString)
    .pipe(z.enum(['dimensions']))
    .optional(),
});

export const blogSearchParamsSchema = z.object({
  category: z
    .union([z.string(), z.array(z.string())])
    .transform(firstString)
    .pipe(z.string().max(60))
    .optional(),
  q: z
    .union([z.string(), z.array(z.string())])
    .transform(firstString)
    .pipe(z.string().max(120))
    .optional(),
});

export function parseCatalogSearchParams(
  raw: RawSearchParams
): CatalogFilterParams {
  const cleaned = cleanSearchParams(raw);
  const parsed = catalogSearchParamsSchema.safeParse(cleaned);

  if (!parsed.success) {
    return {
      materials: [],
      availability: 'all',
      sort: 'default',
      page: 1,
    };
  }

  const data = parsed.data;
  const minPrice =
    data.minPrice !== undefined &&
    data.maxPrice !== undefined &&
    data.minPrice > data.maxPrice
      ? data.maxPrice
      : data.minPrice;

  return {
    q: data.q,
    category: data.category,
    room: data.room,
    maxLength: data.maxLength,
    maxWidth: data.maxWidth,
    maxHeight: data.maxHeight,
    minPrice,
    maxPrice: data.maxPrice,
    color: data.color,
    materials: data.materials ?? [],
    availability: data.availability ?? 'all',
    spaceSaver: data.spaceSaver,
    assembly: data.assembly,
    sort: data.sort ?? 'default',
    page: data.page ?? 1,
    filter: data.filter,
  };
}

/**
 * Strict Zod v4 schemas for Public API Route Handlers (reject unknown query params).
 */
export const roomsQuerySchema = z.strictObject({
  slug: z.string().min(1).max(60).optional(),
  roomType: z.string().min(1).max(80).optional(),
});

export const recommendationsQuerySchema = z.strictObject({
  roomType: z.string().min(1).max(80).optional(),
  maxLength: z.coerce.number().int().min(10).max(500).optional(),
  maxWidth: z.coerce.number().int().min(10).max(500).optional(),
  maxHeight: z.coerce.number().int().min(10).max(500).optional(),
  viewedIds: commaOrArrayStrings.optional(),
  wishlistIds: commaOrArrayStrings.optional(),
  excludeIds: commaOrArrayStrings.optional(),
  limit: z.coerce.number().int().min(1).max(24).optional(),
});

export const blogListQuerySchema = z.strictObject({
  category: z.string().min(1).max(60).optional(),
  q: z.string().min(1).max(120).optional(),
  limit: z.coerce.number().int().min(1).max(50).optional(),
});

export const blogSlugParamsSchema = z.strictObject({
  slug: z
    .string()
    .trim()
    .min(1)
    .max(120)
    .regex(/^[a-z0-9-]+$/, {
      error: 'Format slug artikel tidak valid.',
    }),
});

export const productSlugParamsSchema = z.strictObject({
  slug: z
    .string()
    .trim()
    .min(1)
    .max(160)
    .regex(/^[a-z0-9-]+$/, {
      error: 'Format slug produk tidak valid.',
    }),
});

export const productDetailSearchParamsSchema = z.object({
  variant: z
    .union([z.string(), z.array(z.string())])
    .transform(firstString)
    .pipe(z.string().min(1).max(80))
    .optional(),
  ar: z
    .union([z.string(), z.array(z.string())])
    .transform((val) => {
      const first = firstString(val)?.toLowerCase();
      return first === '1' || first === 'true';
    })
    .optional(),
  tab: z
    .union([z.string(), z.array(z.string())])
    .transform(firstString)
    .pipe(z.enum(['description', 'additional', 'review']))
    .optional(),
});

export const moodboardSearchParamsSchema = z.object({
  product: z
    .union([z.string(), z.array(z.string())])
    .transform(firstString)
    .pipe(z.string().min(1).max(160))
    .optional(),
  variant: z
    .union([z.string(), z.array(z.string())])
    .transform(firstString)
    .pipe(z.string().min(1).max(80))
    .optional(),
});

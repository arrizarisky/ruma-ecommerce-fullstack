import { z } from 'zod';

const uuidSchema = z.uuid({ error: 'ID kode promo tidak valid.' });

export const adminPromosQuerySchema = z.strictObject({});

export const promoCodeIdParamsSchema = z.strictObject({
  id: uuidSchema,
});

const promoCodeStringSchema = z
  .string({ error: 'Kode promo wajib diisi.' })
  .trim()
  .toUpperCase()
  .min(2, { error: 'Kode promo minimal 2 karakter.' })
  .max(32, { error: 'Kode promo maksimal 32 karakter.' })
  .regex(/^[A-Z0-9_-]+$/, {
    error:
      'Kode promo hanya boleh huruf kapital, angka, tanda hubung (-), atau garis bawah (_) tanpa spasi.',
  });

const promoTitleSchema = z
  .string({ error: 'Judul promo wajib diisi.' })
  .trim()
  .min(3, { error: 'Judul promo minimal 3 karakter.' })
  .max(120, { error: 'Judul promo maksimal 120 karakter.' });

const promoDescriptionSchema = z
  .string({ error: 'Deskripsi promo wajib berupa teks.' })
  .trim()
  .max(500, { error: 'Deskripsi promo maksimal 500 karakter.' });

const promoDiscountTypeSchema = z.enum(['percentage', 'fixed'], {
  error: 'Jenis diskon wajib berupa percentage atau fixed.',
});

const promoDiscountValueSchema = z
  .number({ error: 'Nilai diskon wajib berupa angka.' })
  .int({ error: 'Nilai diskon harus berupa bilangan bulat.' })
  .min(1, { error: 'Nilai diskon minimal 1.' })
  .max(1_000_000_000, { error: 'Nilai diskon melebihi batas maksimal.' });

const promoMaxDiscountSchema = z
  .number({ error: 'Batas maksimal diskon harus berupa angka.' })
  .int({ error: 'Batas maksimal diskon harus berupa bilangan bulat.' })
  .min(1, { error: 'Batas maksimal diskon minimal Rp 1.' })
  .max(1_000_000_000, {
    error: 'Batas maksimal diskon melebihi batas wajar.',
  });

const promoMinPurchaseSchema = z
  .number({ error: 'Minimal belanja harus berupa angka.' })
  .int({ error: 'Minimal belanja harus berupa bilangan bulat.' })
  .min(0, { error: 'Minimal belanja tidak boleh negatif.' })
  .max(1_000_000_000, { error: 'Minimal belanja melebihi batas wajar.' });

const promoUsageLimitSchema = z
  .number({ error: 'Kuota total promo harus berupa angka.' })
  .int({ error: 'Kuota total promo harus berupa bilangan bulat.' })
  .min(1, { error: 'Kuota total promo minimal 1.' })
  .max(1_000_000, { error: 'Kuota total promo terlalu besar.' });

const promoPerUserLimitSchema = z
  .number({ error: 'Batas per pengguna harus berupa angka.' })
  .int({ error: 'Batas per pengguna harus berupa bilangan bulat.' })
  .min(1, { error: 'Batas pemakaian per pengguna minimal 1.' })
  .max(100, { error: 'Batas pemakaian per pengguna maksimal 100.' });

const promoDateTimeSchema = z.iso.datetime({
  offset: true,
  error: 'Format tanggal dan waktu harus ISO 8601 yang valid.',
});

export const createAdminPromoBodySchema = z
  .strictObject({
    code: promoCodeStringSchema,
    title: promoTitleSchema,
    description: promoDescriptionSchema.nullable().optional(),
    discount_type: promoDiscountTypeSchema,
    discount_value: promoDiscountValueSchema,
    max_discount_amount: promoMaxDiscountSchema.nullable().optional(),
    min_purchase_amount: promoMinPurchaseSchema.optional().default(0),
    usage_limit: promoUsageLimitSchema.nullable().optional(),
    per_user_limit: promoPerUserLimitSchema.optional().default(1),
    new_user_only: z
      .boolean({ error: 'Opsi pengguna baru harus berupa boolean.' })
      .optional()
      .default(false),
    starts_at: promoDateTimeSchema.optional(),
    expires_at: promoDateTimeSchema.nullable().optional(),
    is_active: z
      .boolean({ error: 'Status aktif harus berupa boolean.' })
      .optional()
      .default(true),
  })
  .superRefine((data, ctx) => {
    if (data.discount_type === 'percentage' && data.discount_value > 100) {
      ctx.addIssue({
        code: 'custom',
        path: ['discount_value'],
        message: 'Nilai diskon persentase harus antara 1% hingga 100%.',
      });
    }
    if (
      data.starts_at &&
      data.expires_at &&
      new Date(data.expires_at) <= new Date(data.starts_at)
    ) {
      ctx.addIssue({
        code: 'custom',
        path: ['expires_at'],
        message: 'Tanggal berakhir harus lebih lambat dari tanggal mulai.',
      });
    }
  });

export const updateAdminPromoBodySchema = z
  .strictObject({
    code: promoCodeStringSchema.optional(),
    title: promoTitleSchema.optional(),
    description: promoDescriptionSchema.nullable().optional(),
    discount_type: promoDiscountTypeSchema.optional(),
    discount_value: promoDiscountValueSchema.optional(),
    max_discount_amount: promoMaxDiscountSchema.nullable().optional(),
    min_purchase_amount: promoMinPurchaseSchema.optional(),
    usage_limit: promoUsageLimitSchema.nullable().optional(),
    per_user_limit: promoPerUserLimitSchema.optional(),
    new_user_only: z
      .boolean({ error: 'Opsi pengguna baru harus berupa boolean.' })
      .optional(),
    starts_at: promoDateTimeSchema.optional(),
    expires_at: promoDateTimeSchema.nullable().optional(),
    is_active: z
      .boolean({ error: 'Status aktif harus berupa boolean.' })
      .optional(),
  })
  .refine((data) => Object.values(data).some((value) => value !== undefined), {
    message: 'Minimal satu kolom kode promo harus diperbarui.',
  })
  .superRefine((data, ctx) => {
    if (
      data.discount_type === 'percentage' &&
      data.discount_value !== undefined &&
      data.discount_value > 100
    ) {
      ctx.addIssue({
        code: 'custom',
        path: ['discount_value'],
        message: 'Nilai diskon persentase harus antara 1% hingga 100%.',
      });
    }
    if (
      data.starts_at &&
      data.expires_at &&
      new Date(data.expires_at) <= new Date(data.starts_at)
    ) {
      ctx.addIssue({
        code: 'custom',
        path: ['expires_at'],
        message: 'Tanggal berakhir harus lebih lambat dari tanggal mulai.',
      });
    }
  });

export type CreateAdminPromoInput = z.infer<typeof createAdminPromoBodySchema>;
export type UpdateAdminPromoInput = z.infer<typeof updateAdminPromoBodySchema>;

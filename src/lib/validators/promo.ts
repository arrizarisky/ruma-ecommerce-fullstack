import { z } from 'zod';

export const validatePromoBodySchema = z.strictObject({
  code: z
    .string({ error: 'Kode promo wajib diisi.' })
    .min(1, { error: 'Masukkan kode promo.' })
    .max(32, { error: 'Kode promo maksimal 32 karakter.' }),
  subtotal: z
    .number({ error: 'Subtotal produk harus berupa angka.' })
    .finite({ error: 'Subtotal produk tidak valid.' })
    .nonnegative({ error: 'Subtotal produk tidak boleh negatif.' }),
});

export type ValidatePromoInput = z.infer<typeof validatePromoBodySchema>;

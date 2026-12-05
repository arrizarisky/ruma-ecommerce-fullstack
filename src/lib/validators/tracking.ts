import { z } from 'zod';

const ORDER_CODE_REGEX = /^RUMA-\d{4}-[A-Z0-9]{6}$/;

export const trackOrderCodeSchema = z
  .string({ error: 'Kode pesanan wajib diisi.' })
  .trim()
  .transform((value) => value.replace(/^#+/, '').trim().toUpperCase())
  .pipe(
    z.string().regex(ORDER_CODE_REGEX, {
      error: 'Format kode pesanan harus RUMA-YYYY-XXXXXX.',
    })
  );

export const trackOrderBodySchema = z.strictObject({
  order_code: trackOrderCodeSchema,
  email: z
    .string({ error: 'Alamat email wajib diisi.' })
    .trim()
    .toLowerCase()
    .max(254, { error: 'Alamat email terlalu panjang.' })
    .pipe(z.email({ error: 'Format alamat email tidak valid.' })),
});

export const orderCodeParamSchema = z
  .string({ error: 'Kode pesanan wajib diisi.' })
  .trim()
  .transform((value) => value.toUpperCase())
  .pipe(
    z.string().regex(ORDER_CODE_REGEX, {
      error: 'Format kode pesanan tidak valid.',
    })
  );

export const orderCodeParamsSchema = z.strictObject({
  orderCode: orderCodeParamSchema,
});

export const trackSearchParamsSchema = z.object({
  code: z
    .union([z.string(), z.array(z.string())])
    .transform((value) => (Array.isArray(value) ? value[0] : value))
    .pipe(trackOrderCodeSchema)
    .optional(),
});

export type TrackOrderInput = z.infer<typeof trackOrderBodySchema>;

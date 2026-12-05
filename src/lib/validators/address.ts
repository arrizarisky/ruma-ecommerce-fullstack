import { z } from 'zod';
import { findShippingCityById } from '@/lib/constants/cities';

export const MAX_ADDRESSES_PER_USER = 20;

const phoneSchema = z
  .string()
  .trim()
  .min(8, { error: 'Nomor telepon minimal 8 digit.' })
  .max(20, { error: 'Nomor telepon maksimal 20 karakter.' })
  .regex(/^[0-9+\-\s()]+$/, {
    error:
      'Nomor telepon hanya boleh berisi angka dan simbol +, -, (), atau spasi.',
  });

export const cityIdSchema = z
  .string()
  .trim()
  .min(1, { error: 'Kota tujuan pengiriman wajib dipilih.' })
  .max(20, { error: 'Kode kota tidak valid.' })
  .refine((value) => Boolean(findShippingCityById(value)), {
    error: 'Kota tujuan pengiriman belum tersedia dalam jangkauan kargo kami.',
  });

export const addressGetQuerySchema = z.strictObject({});

export const addressIdParamsSchema = z.strictObject({
  id: z.uuid({ error: 'ID alamat tidak valid.' }),
});

export const createAddressBodySchema = z.strictObject({
  label: z
    .string()
    .trim()
    .min(2, { error: 'Label alamat minimal 2 karakter.' })
    .max(40, { error: 'Label alamat maksimal 40 karakter.' }),
  recipient_name: z
    .string()
    .trim()
    .min(2, { error: 'Nama penerima minimal 2 karakter.' })
    .max(100, { error: 'Nama penerima maksimal 100 karakter.' }),
  phone: phoneSchema,
  address: z
    .string()
    .trim()
    .min(10, { error: 'Alamat lengkap minimal 10 karakter.' })
    .max(500, { error: 'Alamat lengkap maksimal 500 karakter.' }),
  city_id: cityIdSchema,
  city_name: z.string().trim().max(100).optional(),
  province_name: z.string().trim().max(100).optional(),
  postal_code: z
    .string()
    .trim()
    .regex(/^\d{5}$/, { error: 'Kode pos harus terdiri dari tepat 5 angka.' }),
  is_default: z.boolean().optional().default(false),
});

export const updateAddressBodySchema = z
  .strictObject({
    label: z
      .string()
      .trim()
      .min(2, { error: 'Label alamat minimal 2 karakter.' })
      .max(40, { error: 'Label alamat maksimal 40 karakter.' })
      .optional(),
    recipient_name: z
      .string()
      .trim()
      .min(2, { error: 'Nama penerima minimal 2 karakter.' })
      .max(100, { error: 'Nama penerima maksimal 100 karakter.' })
      .optional(),
    phone: phoneSchema.optional(),
    address: z
      .string()
      .trim()
      .min(10, { error: 'Alamat lengkap minimal 10 karakter.' })
      .max(500, { error: 'Alamat lengkap maksimal 500 karakter.' })
      .optional(),
    city_id: cityIdSchema.optional(),
    city_name: z.string().trim().max(100).optional(),
    province_name: z.string().trim().max(100).optional(),
    postal_code: z
      .string()
      .trim()
      .regex(/^\d{5}$/, { error: 'Kode pos harus terdiri dari tepat 5 angka.' })
      .optional(),
    is_default: z.boolean().optional(),
  })
  .refine(
    (data) =>
      data.label !== undefined ||
      data.recipient_name !== undefined ||
      data.phone !== undefined ||
      data.address !== undefined ||
      data.city_id !== undefined ||
      data.postal_code !== undefined ||
      data.is_default !== undefined,
    {
      error: 'Minimal satu field pembaruan alamat wajib dikirim.',
    }
  );

export type CreateAddressInput = z.infer<typeof createAddressBodySchema>;
export type UpdateAddressInput = z.infer<typeof updateAddressBodySchema>;

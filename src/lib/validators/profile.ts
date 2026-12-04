import { z } from 'zod';

export const profileGetQuerySchema = z.strictObject({});

export const updateProfileBodySchema = z
  .strictObject({
    full_name: z
      .string()
      .trim()
      .min(2, { error: 'Nama lengkap minimal 2 karakter.' })
      .max(120, { error: 'Nama lengkap maksimal 120 karakter.' })
      .optional(),
    phone: z
      .string()
      .trim()
      .min(8, { error: 'Nomor telepon minimal 8 digit.' })
      .max(20, { error: 'Nomor telepon maksimal 20 karakter.' })
      .regex(/^[0-9+\-\s()]+$/, {
        error:
          'Nomor telepon hanya boleh berisi angka dan simbol +, -, (), atau spasi.',
      })
      .optional(),
  })
  .refine((data) => data.full_name !== undefined || data.phone !== undefined, {
    error: 'Minimal satu data profil (nama atau nomor telepon) harus diubah.',
  });

export type UpdateProfileInput = z.infer<typeof updateProfileBodySchema>;

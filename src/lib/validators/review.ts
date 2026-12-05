import { z } from 'zod';

export const ROOM_SIZE_PRESETS = [
  'Kamar Kos 3x3m',
  'Kamar Kos 3x4m',
  'Studio 18–24m²',
  'Apartemen 1BR/2BR',
  'Rumah Tapak Minimalis',
] as const;

export const createReviewFieldsSchema = z.strictObject({
  order_item_id: z.uuid({ error: 'ID item pesanan tidak valid.' }),
  rating: z
    .number({ error: 'Rating wajib berupa angka 1 sampai 5.' })
    .int({ error: 'Rating harus bilangan bulat.' })
    .min(1, { error: 'Rating minimal 1 bintang.' })
    .max(5, { error: 'Rating maksimal 5 bintang.' }),
  comment: z
    .string({ error: 'Komentar ulasan wajib diisi.' })
    .trim()
    .min(10, { error: 'Komentar ulasan minimal 10 karakter.' })
    .max(1000, { error: 'Komentar ulasan maksimal 1000 karakter.' }),
  room_size_tag: z
    .string()
    .trim()
    .min(2, { error: 'Tag ukuran ruang minimal 2 karakter.' })
    .max(60, { error: 'Tag ukuran ruang maksimal 60 karakter.' })
    .nullable()
    .optional(),
});

export type CreateReviewFieldsInput = z.infer<typeof createReviewFieldsSchema>;

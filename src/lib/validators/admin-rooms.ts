import { z } from 'zod';

const uuidSchema = z.uuid({ error: 'Format UUID tidak valid.' });

const safeRoomImageUrlSchema = z
  .string({ error: 'URL foto ruangan wajib diisi.' })
  .trim()
  .min(1, { error: 'URL foto ruangan wajib diisi.' })
  .max(600, { error: 'URL foto ruangan maksimal 600 karakter.' })
  .refine((val) => val.startsWith('/images/') || val.startsWith('https://'), {
    error: 'URL foto ruangan wajib memakai path /images/ atau protokol HTTPS.',
  });

const roomSlugSchema = z
  .string()
  .trim()
  .toLowerCase()
  .min(2, { error: 'Slug ruangan minimal 2 karakter.' })
  .max(80, { error: 'Slug ruangan maksimal 80 karakter.' })
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, {
    error: 'Slug ruangan hanya boleh berisi huruf kecil, angka, dan tanda hubung (-).',
  });

const roundPercent = (value: number) => Math.round(value * 100) / 100;

export const adminRoomsQuerySchema = z.strictObject({});

export const roomSceneIdParamsSchema = z.strictObject({
  id: uuidSchema,
});

export const roomHotspotInputSchema = z.strictObject({
  product_id: uuidSchema,
  variant_id: uuidSchema.nullable().optional(),
  x_percent: z
    .number({ error: 'Koordinat X (%) wajib berupa angka.' })
    .min(2, { error: 'Koordinat X minimal 2%.' })
    .max(98, { error: 'Koordinat X maksimal 98%.' })
    .transform(roundPercent),
  y_percent: z
    .number({ error: 'Koordinat Y (%) wajib berupa angka.' })
    .min(2, { error: 'Koordinat Y minimal 2%.' })
    .max(98, { error: 'Koordinat Y maksimal 98%.' })
    .transform(roundPercent),
  sort_order: z
    .number({ error: 'Urutan pin wajib berupa angka.' })
    .int()
    .min(1, { error: 'Urutan pin minimal 1.' })
    .max(50, { error: 'Urutan pin maksimal 50.' })
    .optional(),
  note: z.string().trim().max(160).nullable().optional(),
});

export const createAdminRoomBodySchema = z.strictObject({
  title: z
    .string({ error: 'Judul tab ruangan wajib diisi.' })
    .trim()
    .min(2, { error: 'Judul tab ruangan minimal 2 karakter.' })
    .max(120, { error: 'Judul tab ruangan maksimal 120 karakter.' }),
  subtitle: z
    .string({ error: 'Subjudul ruangan wajib diisi.' })
    .trim()
    .min(2, { error: 'Subjudul ruangan minimal 2 karakter.' })
    .max(200, { error: 'Subjudul ruangan maksimal 200 karakter.' }),
  slug: roomSlugSchema.optional(),
  dimensions_label: z.string().trim().max(60).optional(),
  description: z.string().trim().max(600).optional(),
  image_url: safeRoomImageUrlSchema,
  bundle_discount_percent: z
    .number({ error: 'Diskon paket wajib berupa angka.' })
    .int()
    .min(0, { error: 'Diskon paket minimal 0%.' })
    .max(50, { error: 'Diskon paket maksimal 50%.' })
    .optional(),
  sort_order: z
    .number({ error: 'Urutan tampil wajib berupa angka.' })
    .int()
    .min(0, { error: 'Urutan tampil minimal 0.' })
    .max(999, { error: 'Urutan tampil maksimal 999.' })
    .optional(),
  is_active: z.boolean().optional(),
  hotspots: z
    .array(roomHotspotInputSchema)
    .max(20, { error: 'Maksimal 20 pin hotspot per ruangan.' })
    .optional(),
});

export const updateAdminRoomBodySchema = z
  .strictObject({
    title: z
      .string()
      .trim()
      .min(2, { error: 'Judul tab ruangan minimal 2 karakter.' })
      .max(120, { error: 'Judul tab ruangan maksimal 120 karakter.' })
      .optional(),
    subtitle: z
      .string()
      .trim()
      .min(2, { error: 'Subjudul ruangan minimal 2 karakter.' })
      .max(200, { error: 'Subjudul ruangan maksimal 200 karakter.' })
      .optional(),
    slug: roomSlugSchema.optional(),
    dimensions_label: z.string().trim().max(60).optional(),
    description: z.string().trim().max(600).optional(),
    image_url: safeRoomImageUrlSchema.optional(),
    bundle_discount_percent: z
      .number()
      .int()
      .min(0, { error: 'Diskon paket minimal 0%.' })
      .max(50, { error: 'Diskon paket maksimal 50%.' })
      .optional(),
    sort_order: z
      .number()
      .int()
      .min(0, { error: 'Urutan tampil minimal 0.' })
      .max(999, { error: 'Urutan tampil maksimal 999.' })
      .optional(),
    is_active: z.boolean().optional(),
    hotspots: z
      .array(roomHotspotInputSchema)
      .max(20, { error: 'Maksimal 20 pin hotspot per ruangan.' })
      .optional(),
  })
  .refine(
    (data) =>
      Object.values(data).some((value) => value !== undefined),
    { message: 'Minimal satu kolom ruangan atau hotspot harus diperbarui.' }
  );

export type RoomHotspotInput = z.infer<typeof roomHotspotInputSchema>;
export type CreateAdminRoomInput = z.infer<typeof createAdminRoomBodySchema>;
export type UpdateAdminRoomInput = z.infer<typeof updateAdminRoomBodySchema>;

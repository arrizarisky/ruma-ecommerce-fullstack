import { z } from 'zod';

const uuidSchema = z.uuid({ error: 'Format UUID tidak valid.' });

const safeMediaUrlSchema = z
  .string({ error: 'URL gambar wajib diisi.' })
  .trim()
  .min(1, { error: 'URL gambar wajib diisi.' })
  .max(600, { error: 'URL gambar terlalu panjang.' })
  .refine(
    (val) =>
      val.startsWith('/images/') ||
      val.startsWith('https://'),
    {
      error: 'URL gambar wajib menggunakan path /images/ atau protokol HTTPS.',
    }
  );

const optionalHttpsUrlSchema = z
  .string()
  .trim()
  .max(600, { error: 'URL terlalu panjang.' })
  .refine(
    (val) => val.startsWith('https://') || val.startsWith('/'),
    { error: 'URL wajib dimulai dengan https:// atau /.' }
  )
  .nullable()
  .optional();

const slugSchema = z
  .string({ error: 'Slug produk wajib diisi.' })
  .trim()
  .toLowerCase()
  .min(3, { error: 'Slug produk minimal 3 karakter.' })
  .max(140, { error: 'Slug produk maksimal 140 karakter.' })
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, {
    error: 'Slug hanya boleh berisi huruf kecil, angka, dan tanda hubung (-).',
  });

const skuSchema = z
  .string({ error: 'SKU varian wajib diisi.' })
  .trim()
  .toUpperCase()
  .min(3, { error: 'SKU minimal 3 karakter.' })
  .max(48, { error: 'SKU maksimal 48 karakter.' })
  .regex(/^[A-Z0-9._-]+$/, {
    error: 'SKU hanya boleh berisi huruf kapital, angka, titik, garis bawah, atau tanda hubung.',
  });

const colorHexSchema = z
  .string({ error: 'Kode warna hex wajib diisi.' })
  .trim()
  .regex(/^#[0-9A-Fa-f]{6}$/, {
    error: 'Format kode warna harus hex 6 digit (contoh: #7A907C).',
  });

const variantPayloadFields = {
  sku: skuSchema,
  color_name: z
    .string({ error: 'Nama warna wajib diisi.' })
    .trim()
    .min(2, { error: 'Nama warna minimal 2 karakter.' })
    .max(60, { error: 'Nama warna maksimal 60 karakter.' }),
  color_hex: colorHexSchema,
  material_name: z
    .string({ error: 'Nama material wajib diisi.' })
    .trim()
    .min(2, { error: 'Nama material minimal 2 karakter.' })
    .max(80, { error: 'Nama material maksimal 80 karakter.' }),
  length_cm: z
    .number({ error: 'Panjang (cm) wajib berupa angka.' })
    .int()
    .min(1, { error: 'Panjang minimal 1 cm.' })
    .max(500, { error: 'Panjang maksimal 500 cm.' }),
  width_cm: z
    .number({ error: 'Lebar (cm) wajib berupa angka.' })
    .int()
    .min(1, { error: 'Lebar minimal 1 cm.' })
    .max(500, { error: 'Lebar maksimal 500 cm.' }),
  height_cm: z
    .number({ error: 'Tinggi (cm) wajib berupa angka.' })
    .int()
    .min(1, { error: 'Tinggi minimal 1 cm.' })
    .max(500, { error: 'Tinggi maksimal 500 cm.' }),
  weight_gram: z
    .number({ error: 'Berat (gram) wajib berupa angka.' })
    .int()
    .min(50, { error: 'Berat minimal 50 gram.' })
    .max(500_000, { error: 'Berat maksimal 500.000 gram.' }),
  price: z
    .number({ error: 'Harga varian wajib berupa angka.' })
    .int()
    .min(1000, { error: 'Harga minimal Rp 1.000.' })
    .max(500_000_000, { error: 'Harga melebihi batas maksimal.' }),
  stock: z
    .number({ error: 'Stok varian wajib berupa angka.' })
    .int()
    .min(0, { error: 'Stok tidak boleh negatif.' })
    .max(100_000, { error: 'Stok melebihi batas maksimal.' }),
  image_url: safeMediaUrlSchema,
};

export const adminProductsQuerySchema = z.strictObject({
  category: z.string().trim().max(80).optional(),
  status: z.enum(['all', 'active', 'inactive']).optional(),
  q: z.string().trim().max(120).optional(),
});

export const createAdminProductBodySchema = z.strictObject({
  action: z.literal('create_product'),
  category_id: uuidSchema,
  name: z
    .string({ error: 'Nama produk wajib diisi.' })
    .trim()
    .min(3, { error: 'Nama produk minimal 3 karakter.' })
    .max(160, { error: 'Nama produk maksimal 160 karakter.' }),
  slug: slugSchema,
  tagline: z.string().trim().max(220).nullable().optional(),
  description: z
    .string({ error: 'Deskripsi produk wajib diisi.' })
    .trim()
    .min(10, { error: 'Deskripsi produk minimal 10 karakter.' })
    .max(4000, { error: 'Deskripsi produk maksimal 4000 karakter.' }),
  base_price: z
    .number({ error: 'Harga dasar wajib diisi.' })
    .int()
    .min(1000, { error: 'Harga dasar minimal Rp 1.000.' })
    .max(500_000_000),
  original_price: z
    .number()
    .int()
    .min(1000)
    .max(500_000_000)
    .nullable()
    .optional(),
  room_type: z.string().trim().min(2).max(60).nullable().optional(),
  is_customizable: z.boolean().optional(),
  is_multifunctional: z.boolean().optional(),
  assembly_available: z.boolean().optional(),
  assembly_fee: z.number().int().min(0).max(50_000_000).optional(),
  assembly_manual_url: optionalHttpsUrlSchema,
  features: z.array(z.string().trim().min(1).max(200)).max(12).optional(),
  materials: z.array(z.string().trim().min(1).max(120)).max(12).optional(),
  is_best_seller: z.boolean().optional(),
  is_space_saver: z.boolean().optional(),
  is_new: z.boolean().optional(),
  is_active: z.boolean().optional(),
  initial_variant: z.strictObject(variantPayloadFields),
});

export const createAdminVariantBodySchema = z.strictObject({
  action: z.literal('create_variant'),
  product_id: uuidSchema,
  ...variantPayloadFields,
});

export const postAdminProductBodySchema = z.discriminatedUnion('action', [
  createAdminProductBodySchema,
  createAdminVariantBodySchema,
]);

export const updateAdminProductBodySchema = z
  .strictObject({
    action: z.literal('update_product'),
    product_id: uuidSchema,
    category_id: uuidSchema.optional(),
    name: z.string().trim().min(3).max(160).optional(),
    slug: slugSchema.optional(),
    tagline: z.string().trim().max(220).nullable().optional(),
    description: z.string().trim().min(10).max(4000).optional(),
    base_price: z.number().int().min(1000).max(500_000_000).optional(),
    original_price: z
      .number()
      .int()
      .min(1000)
      .max(500_000_000)
      .nullable()
      .optional(),
    room_type: z.string().trim().min(2).max(60).nullable().optional(),
    is_customizable: z.boolean().optional(),
    is_multifunctional: z.boolean().optional(),
    assembly_available: z.boolean().optional(),
    assembly_fee: z.number().int().min(0).max(50_000_000).optional(),
    assembly_manual_url: optionalHttpsUrlSchema,
    features: z.array(z.string().trim().min(1).max(200)).max(12).optional(),
    materials: z.array(z.string().trim().min(1).max(120)).max(12).optional(),
    is_best_seller: z.boolean().optional(),
    is_space_saver: z.boolean().optional(),
    is_new: z.boolean().optional(),
    is_active: z.boolean().optional(),
  })
  .refine(
    (data) => {
      const keys = Object.keys(data).filter(
        (k) => k !== 'action' && k !== 'product_id'
      );
      return keys.some(
        (k) => data[k as keyof typeof data] !== undefined
      );
    },
    { message: 'Minimal satu kolom produk harus diperbarui.' }
  );

export const updateAdminVariantBodySchema = z
  .strictObject({
    action: z.literal('update_variant'),
    variant_id: uuidSchema,
    sku: skuSchema.optional(),
    color_name: z.string().trim().min(2).max(60).optional(),
    color_hex: colorHexSchema.optional(),
    material_name: z.string().trim().min(2).max(80).optional(),
    length_cm: z.number().int().min(1).max(500).optional(),
    width_cm: z.number().int().min(1).max(500).optional(),
    height_cm: z.number().int().min(1).max(500).optional(),
    weight_gram: z.number().int().min(50).max(500_000).optional(),
    price: z.number().int().min(1000).max(500_000_000).optional(),
    stock: z.number().int().min(0).max(100_000).optional(),
    image_url: safeMediaUrlSchema.optional(),
  })
  .refine(
    (data) => {
      const keys = Object.keys(data).filter(
        (k) => k !== 'action' && k !== 'variant_id'
      );
      return keys.some(
        (k) => data[k as keyof typeof data] !== undefined
      );
    },
    { message: 'Minimal satu kolom varian harus diperbarui.' }
  );

export const patchAdminProductBodySchema = z.discriminatedUnion('action', [
  updateAdminProductBodySchema,
  updateAdminVariantBodySchema,
]);

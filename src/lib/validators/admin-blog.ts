import { z } from 'zod';

const uuidSchema = z.uuid({ error: 'Format UUID tidak valid.' });

export const BLOG_CATEGORY_SUGGESTIONS = [
  'Tips Ruang Kompak',
  'Panduan Belanja',
  'Inspirasi Ruang',
  'Perawatan Furnitur',
  'Sofa',
  'Materials',
  'Design',
  'Space Saving',
] as const;

const blogSlugSchema = z
  .string({ error: 'Slug artikel wajib diisi.' })
  .trim()
  .toLowerCase()
  .min(2, { error: 'Slug artikel minimal 2 karakter.' })
  .max(120, { error: 'Slug artikel maksimal 120 karakter.' })
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, {
    error:
      'Slug artikel hanya boleh berisi huruf kecil, angka, dan tanda hubung (-).',
  });

const safeCoverImageUrlSchema = z
  .string({ error: 'URL gambar sampul wajib diisi.' })
  .trim()
  .min(1, { error: 'URL gambar sampul wajib diisi.' })
  .max(600, { error: 'URL gambar sampul maksimal 600 karakter.' })
  .refine((val) => val.startsWith('/images/') || val.startsWith('https://'), {
    error:
      'URL gambar sampul wajib memakai path /images/ atau protokol HTTPS.',
  });

const blogContentSchema = z
  .string({ error: 'Isi artikel wajib diisi.' })
  .trim()
  .min(10, { error: 'Isi artikel minimal 10 karakter.' })
  .max(50_000, { error: 'Isi artikel maksimal 50.000 karakter.' });

const blogTitleSchema = z
  .string({ error: 'Judul artikel wajib diisi.' })
  .trim()
  .min(3, { error: 'Judul artikel minimal 3 karakter.' })
  .max(180, { error: 'Judul artikel maksimal 180 karakter.' });

const blogCategorySchema = z
  .string({ error: 'Kategori artikel wajib diisi.' })
  .trim()
  .min(2, { error: 'Kategori artikel minimal 2 karakter.' })
  .max(60, { error: 'Kategori artikel maksimal 60 karakter.' });

const blogExcerptSchema = z
  .string({ error: 'Ringkasan artikel wajib diisi.' })
  .trim()
  .min(5, { error: 'Ringkasan artikel minimal 5 karakter.' })
  .max(500, { error: 'Ringkasan artikel maksimal 500 karakter.' });

const blogAuthorSchema = z
  .string({ error: 'Nama penulis wajib berupa teks.' })
  .trim()
  .min(2, { error: 'Nama penulis minimal 2 karakter.' })
  .max(80, { error: 'Nama penulis maksimal 80 karakter.' });

const blogReadTimeSchema = z
  .number({ error: 'Estimasi waktu baca wajib berupa angka.' })
  .int({ error: 'Estimasi waktu baca harus bilangan bulat.' })
  .min(1, { error: 'Estimasi waktu baca minimal 1 menit.' })
  .max(120, { error: 'Estimasi waktu baca maksimal 120 menit.' });

const relatedProductIdsSchema = z
  .array(uuidSchema, { error: 'Daftar produk terkait tidak valid.' })
  .max(12, { error: 'Maksimal 12 produk terkait per artikel.' });

export const adminBlogQuerySchema = z.strictObject({});

export const blogPostIdParamsSchema = z.strictObject({
  id: uuidSchema,
});

export const createAdminBlogBodySchema = z
  .strictObject({
    title: blogTitleSchema,
    slug: blogSlugSchema.optional(),
    category: blogCategorySchema,
    excerpt: blogExcerptSchema,
    content: blogContentSchema.optional(),
    content_markdown: blogContentSchema.optional(),
    cover_image_url: safeCoverImageUrlSchema,
    author_name: blogAuthorSchema.optional(),
    read_time_minutes: blogReadTimeSchema.optional(),
    related_product_ids: relatedProductIdsSchema.optional(),
    is_published: z.boolean().optional(),
  })
  .refine((data) => Boolean(data.content || data.content_markdown), {
    message: 'Isi artikel wajib diisi.',
    path: ['content'],
  });

export const updateAdminBlogBodySchema = z
  .strictObject({
    title: blogTitleSchema.optional(),
    slug: blogSlugSchema.optional(),
    category: blogCategorySchema.optional(),
    excerpt: blogExcerptSchema.optional(),
    content: blogContentSchema.optional(),
    content_markdown: blogContentSchema.optional(),
    cover_image_url: safeCoverImageUrlSchema.optional(),
    author_name: blogAuthorSchema.optional(),
    read_time_minutes: blogReadTimeSchema.optional(),
    related_product_ids: relatedProductIdsSchema.optional(),
    is_published: z.boolean().optional(),
  })
  .refine((data) => Object.values(data).some((value) => value !== undefined), {
    message: 'Minimal satu kolom artikel harus diperbarui.',
  });

export type CreateAdminBlogInput = z.infer<typeof createAdminBlogBodySchema>;
export type UpdateAdminBlogInput = z.infer<typeof updateAdminBlogBodySchema>;

import { z } from 'zod';
import { cityIdSchema } from '@/lib/validators/address';
import { MAX_CART_QUANTITY_PER_VARIANT } from '@/lib/validators/cart';

export const MAX_CHECKOUT_ITEMS = 20;

const variantIdSchema = z.uuid({ error: 'ID varian produk tidak valid.' });

const quantitySchema = z
  .number({ error: 'Kuantitas harus berupa angka.' })
  .int({ error: 'Kuantitas harus berupa bilangan bulat.' })
  .min(1, { error: 'Kuantitas minimal 1 unit.' })
  .max(MAX_CART_QUANTITY_PER_VARIANT, {
    error: `Kuantitas maksimal ${MAX_CART_QUANTITY_PER_VARIANT} unit per varian.`,
  });

const courierServiceSchema = z
  .string({ error: 'Layanan kurir wajib dipilih.' })
  .trim()
  .regex(/^[a-z0-9_:-]{2,64}$/, {
    error: 'Kode layanan kurir kargo tidak valid.',
  });

function hasUniqueVariants<T extends { variant_id: string }>(
  items: T[]
): boolean {
  return new Set(items.map((item) => item.variant_id)).size === items.length;
}

export const shippingCalculateItemSchema = z.strictObject({
  variant_id: variantIdSchema,
  quantity: quantitySchema,
});

export const shippingCalculateBodySchema = z.strictObject({
  destination_city_id: cityIdSchema,
  items: z
    .array(shippingCalculateItemSchema, {
      error: 'Daftar item pengiriman wajib berupa array.',
    })
    .min(1, { error: 'Minimal 1 item diperlukan untuk menghitung ongkir.' })
    .max(MAX_CHECKOUT_ITEMS, {
      error: `Maksimal ${MAX_CHECKOUT_ITEMS} item dalam sekali perhitungan.`,
    })
    .refine(hasUniqueVariants, {
      error: 'Terdapat varian produk duplikat dalam daftar pengiriman.',
    }),
});

export const checkoutItemSchema = z.strictObject({
  variant_id: variantIdSchema,
  quantity: quantitySchema,
  include_assembly: z.boolean().optional().default(false),
});

export const checkoutBodySchema = z.strictObject({
  address_id: z.uuid({ error: 'ID alamat pengiriman tidak valid.' }),
  courier_service: courierServiceSchema,
  checkout_mode: z.enum(['cart', 'buy_now']).optional(),
  promo_code: z
    .string({ error: 'Kode promo harus berupa teks.' })
    .trim()
    .max(32, { error: 'Kode promo maksimal 32 karakter.' })
    .optional(),
  items: z
    .array(checkoutItemSchema, {
      error: 'Daftar item checkout wajib berupa array.',
    })
    .min(1, { error: 'Keranjang belanja tidak boleh kosong.' })
    .max(MAX_CHECKOUT_ITEMS, {
      error: `Maksimal ${MAX_CHECKOUT_ITEMS} jenis varian dalam satu pesanan.`,
    })
    .refine(hasUniqueVariants, {
      error: 'Terdapat varian produk duplikat dalam pesanan.',
    }),
});

export type ShippingCalculateInput = z.infer<
  typeof shippingCalculateBodySchema
>;
export type CheckoutInput = z.infer<typeof checkoutBodySchema>;
export type CheckoutItemInput = z.infer<typeof checkoutItemSchema>;

import { z } from 'zod';

export const MAX_CART_QUANTITY_PER_VARIANT = 20;
export const MAX_CART_BATCH_ITEMS = 20;

export const cartGetQuerySchema = z.strictObject({});

export const cartSingleAddBodySchema = z.strictObject({
  variant_id: z.uuid({ error: 'ID varian produk tidak valid.' }),
  quantity: z
    .number({ error: 'Kuantitas harus berupa angka.' })
    .int({ error: 'Kuantitas harus berupa bilangan bulat.' })
    .min(1, { error: 'Kuantitas minimal 1 unit.' })
    .max(MAX_CART_QUANTITY_PER_VARIANT, {
      error: `Kuantitas maksimal ${MAX_CART_QUANTITY_PER_VARIANT} unit per varian.`,
    })
    .default(1),
  include_assembly: z.boolean().optional().default(false),
});

export const cartBatchAddBodySchema = z.strictObject({
  items: z
    .array(cartSingleAddBodySchema)
    .min(1, { error: 'Minimal 1 produk wajib dipilih.' })
    .max(MAX_CART_BATCH_ITEMS, {
      error: `Maksimal ${MAX_CART_BATCH_ITEMS} item dalam sekali tambah paket.`,
    }),
});

export const cartPostBodySchema = z.union([
  cartSingleAddBodySchema,
  cartBatchAddBodySchema,
]);

export const cartPatchBodySchema = z
  .strictObject({
    variant_id: z.uuid({ error: 'ID varian produk tidak valid.' }),
    quantity: z
      .number({ error: 'Kuantitas harus berupa angka.' })
      .int({ error: 'Kuantitas harus berupa bilangan bulat.' })
      .min(1, { error: 'Kuantitas minimal 1 unit.' })
      .max(MAX_CART_QUANTITY_PER_VARIANT, {
        error: `Kuantitas maksimal ${MAX_CART_QUANTITY_PER_VARIANT} unit per varian.`,
      })
      .optional(),
    include_assembly: z.boolean().optional(),
  })
  .refine(
    (data) =>
      data.quantity !== undefined || data.include_assembly !== undefined,
    {
      error: 'Minimal kuantitas atau opsi jasa rakit harus diperbarui.',
    }
  );

export const cartDeleteQuerySchema = z.strictObject({
  variantId: z.uuid({ error: 'ID varian produk tidak valid.' }).optional(),
});

export const cartDeleteBodySchema = z.union([
  z.strictObject({
    variant_id: z.uuid({ error: 'ID varian produk tidak valid.' }),
  }),
  z.strictObject({
    clearAll: z.literal(true),
  }),
]);

export type CartSingleAddInput = z.infer<typeof cartSingleAddBodySchema>;
export type CartPatchInput = z.infer<typeof cartPatchBodySchema>;

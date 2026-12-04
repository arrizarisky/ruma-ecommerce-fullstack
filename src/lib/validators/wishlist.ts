import { z } from 'zod';

export const wishlistGetQuerySchema = z.strictObject({});

export const wishlistUpsertBodySchema = z.strictObject({
  productId: z.uuid({ error: 'ID produk tidak valid.' }),
});

export const wishlistDeleteBodySchema = z.union([
  z.strictObject({
    productId: z.uuid({ error: 'ID produk tidak valid.' }),
  }),
  z.strictObject({
    clearAll: z.literal(true),
  }),
]);

export const wishlistDeleteQuerySchema = z.strictObject({
  productId: z.uuid({ error: 'ID produk tidak valid.' }).optional(),
});

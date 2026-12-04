import { z } from 'zod';

export const MAX_MOODBOARD_ITEMS = 50;
export const MAX_MOODBOARDS_PER_USER = 20;
export const MAX_MOODBOARD_RAW_BYTES = 65_536;

export const moodboardIdParamsSchema = z.strictObject({
  id: z.uuid({ error: 'ID moodboard tidak valid.' }),
});

export const moodboardListQuerySchema = z.strictObject({});

export const moodboardCanvasNodeSchema = z.strictObject({
  instanceId: z
    .string()
    .trim()
    .min(1, { error: 'ID instance item kanvas wajib diisi.' })
    .max(64, { error: 'ID instance item kanvas terlalu panjang.' })
    .regex(/^[a-zA-Z0-9_-]+$/, {
      error: 'Format ID item kanvas tidak valid.',
    }),
  productId: z.uuid({ error: 'ID produk kanvas tidak valid.' }),
  variantId: z.uuid({ error: 'ID varian kanvas tidak valid.' }).nullable(),
  x: z.number().finite().min(-200).max(4000),
  y: z.number().finite().min(-200).max(4000),
  scale: z.number().finite().min(0.5).max(2.5),
  rotation: z.number().int().min(-360).max(360),
  zIndex: z.number().int().min(1).max(1000),
});

export const canvasStateSchema = z
  .array(moodboardCanvasNodeSchema)
  .max(MAX_MOODBOARD_ITEMS, {
    error: `Maksimal ${MAX_MOODBOARD_ITEMS} furnitur dalam satu kanvas moodboard.`,
  });

const roomDimensionSchema = z
  .number()
  .int()
  .min(100, { error: 'Dimensi ruangan minimal 100 cm.' })
  .max(2500, { error: 'Dimensi ruangan maksimal 2500 cm.' })
  .nullable();

export const createMoodboardBodySchema = z.strictObject({
  title: z
    .string()
    .trim()
    .min(1, { error: 'Judul moodboard wajib diisi.' })
    .max(80, { error: 'Judul moodboard maksimal 80 karakter.' }),
  room_width_cm: roomDimensionSchema.optional(),
  room_length_cm: roomDimensionSchema.optional(),
  canvas_state: canvasStateSchema.default([]),
});

export const updateMoodboardBodySchema = z
  .strictObject({
    title: z
      .string()
      .trim()
      .min(1, { error: 'Judul moodboard wajib diisi.' })
      .max(80, { error: 'Judul moodboard maksimal 80 karakter.' })
      .optional(),
    room_width_cm: roomDimensionSchema.optional(),
    room_length_cm: roomDimensionSchema.optional(),
    canvas_state: canvasStateSchema.optional(),
  })
  .refine(
    (data) =>
      data.title !== undefined ||
      data.room_width_cm !== undefined ||
      data.room_length_cm !== undefined ||
      data.canvas_state !== undefined,
    { error: 'Minimal satu field pembaruan moodboard wajib dikirim.' }
  );

export type CreateMoodboardInput = z.infer<typeof createMoodboardBodySchema>;
export type UpdateMoodboardInput = z.infer<typeof updateMoodboardBodySchema>;

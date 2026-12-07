import { z } from 'zod';
import {
  DEFAULT_CUTOUT_CM,
  MAX_ROOM_DIM_CM,
  MIN_ARM_CM,
  MIN_CUTOUT_CM,
  MIN_ROOM_DIM_CM,
  ROOM_DIM_STEP_CM,
} from '@/lib/moodboard/floorplan';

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

export const canvasNodesSchema = z
  .array(moodboardCanvasNodeSchema)
  .max(MAX_MOODBOARD_ITEMS, {
    error: `Maksimal ${MAX_MOODBOARD_ITEMS} furnitur dalam satu kanvas moodboard.`,
  });

export const roomShapeSchema = z.enum(['rectangle', 'l-shape']);

export const roomCutoutCornerSchema = z.enum([
  'top-left',
  'top-right',
  'bottom-left',
  'bottom-right',
]);

const cutoutDimensionSchema = z
  .number()
  .int({ error: 'Ukuran potongan L harus bilangan bulat (cm).' })
  .min(MIN_CUTOUT_CM, {
    error: `Ukuran potongan L minimal ${MIN_CUTOUT_CM} cm.`,
  })
  .max(MAX_ROOM_DIM_CM - MIN_ARM_CM, {
    error: `Ukuran potongan L maksimal ${MAX_ROOM_DIM_CM - MIN_ARM_CM} cm.`,
  })
  .refine((val) => val % ROOM_DIM_STEP_CM === 0, {
    error: `Ukuran potongan L harus kelipatan ${ROOM_DIM_STEP_CM} cm.`,
  });

export const structuredCanvasStateSchema = z.strictObject({
  nodes: canvasNodesSchema.default([]),
  roomShape: roomShapeSchema.default('rectangle'),
  cutoutCorner: roomCutoutCornerSchema.default('top-right'),
  cutoutWidthCm: cutoutDimensionSchema.default(DEFAULT_CUTOUT_CM),
  cutoutLengthCm: cutoutDimensionSchema.default(DEFAULT_CUTOUT_CM),
});

/**
 * Backward-compatible canvas_state validator:
 * Accepts both legacy node arrays (`MoodboardCanvasNode[]`) and
 * structured objects (`{ nodes, roomShape, cutoutCorner, cutoutWidthCm, cutoutLengthCm }`),
 * normalizing both to the structured shape with Zod v4 defaults.
 */
export const canvasStateSchema = z.union([
  canvasNodesSchema.transform((nodes) => ({
    nodes,
    roomShape: 'rectangle' as const,
    cutoutCorner: 'top-right' as const,
    cutoutWidthCm: DEFAULT_CUTOUT_CM,
    cutoutLengthCm: DEFAULT_CUTOUT_CM,
  })),
  structuredCanvasStateSchema,
]);

export type StructuredCanvasState = z.infer<typeof structuredCanvasStateSchema>;

const roomDimensionSchema = z
  .number()
  .int({ error: 'Dimensi ruangan harus bilangan bulat (cm).' })
  .min(MIN_ROOM_DIM_CM, {
    error: `Dimensi ruangan minimal ${MIN_ROOM_DIM_CM} cm.`,
  })
  .max(MAX_ROOM_DIM_CM, {
    error: `Dimensi ruangan maksimal ${MAX_ROOM_DIM_CM} cm.`,
  })
  .refine((val) => val % ROOM_DIM_STEP_CM === 0, {
    error: `Dimensi ruangan harus kelipatan ${ROOM_DIM_STEP_CM} cm.`,
  })
  .nullable();

const DEFAULT_STRUCTURED_CANVAS: StructuredCanvasState = {
  nodes: [],
  roomShape: 'rectangle',
  cutoutCorner: 'top-right',
  cutoutWidthCm: DEFAULT_CUTOUT_CM,
  cutoutLengthCm: DEFAULT_CUTOUT_CM,
};

export const createMoodboardBodySchema = z
  .strictObject({
    title: z
      .string()
      .trim()
      .min(1, { error: 'Judul moodboard wajib diisi.' })
      .max(80, { error: 'Judul moodboard maksimal 80 karakter.' }),
    room_width_cm: roomDimensionSchema.optional(),
    room_length_cm: roomDimensionSchema.optional(),
    canvas_state: canvasStateSchema.default(DEFAULT_STRUCTURED_CANVAS),
  })
  .superRefine((data, ctx) => {
    if (data.canvas_state.roomShape === 'l-shape') {
      const widthCm = data.room_width_cm ?? null;
      const lengthCm = data.room_length_cm ?? null;
      if (widthCm === null || lengthCm === null) {
        ctx.addIssue({
          code: 'custom',
          message: 'Lebar dan panjang ruangan wajib diisi untuk denah Bentuk L.',
        });
        return;
      }
      if (data.canvas_state.cutoutWidthCm > widthCm - MIN_ARM_CM) {
        ctx.addIssue({
          code: 'custom',
          message: `Lebar potongan L maksimal ${widthCm - MIN_ARM_CM} cm untuk ruangan lebar ${widthCm} cm.`,
        });
      }
      if (data.canvas_state.cutoutLengthCm > lengthCm - MIN_ARM_CM) {
        ctx.addIssue({
          code: 'custom',
          message: `Panjang potongan L maksimal ${lengthCm - MIN_ARM_CM} cm untuk ruangan panjang ${lengthCm} cm.`,
        });
      }
    }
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
  )
  .superRefine((data, ctx) => {
    if (
      data.canvas_state?.roomShape === 'l-shape' &&
      data.room_width_cm !== undefined &&
      data.room_length_cm !== undefined
    ) {
      if (data.room_width_cm === null || data.room_length_cm === null) {
        ctx.addIssue({
          code: 'custom',
          message: 'Lebar dan panjang ruangan wajib diisi untuk denah Bentuk L.',
        });
        return;
      }
      if (data.canvas_state.cutoutWidthCm > data.room_width_cm - MIN_ARM_CM) {
        ctx.addIssue({
          code: 'custom',
          message: `Lebar potongan L maksimal ${data.room_width_cm - MIN_ARM_CM} cm untuk ruangan lebar ${data.room_width_cm} cm.`,
        });
      }
      if (data.canvas_state.cutoutLengthCm > data.room_length_cm - MIN_ARM_CM) {
        ctx.addIssue({
          code: 'custom',
          message: `Panjang potongan L maksimal ${data.room_length_cm - MIN_ARM_CM} cm untuk ruangan panjang ${data.room_length_cm} cm.`,
        });
      }
    }
  });

export type CreateMoodboardInput = z.infer<typeof createMoodboardBodySchema>;
export type UpdateMoodboardInput = z.infer<typeof updateMoodboardBodySchema>;

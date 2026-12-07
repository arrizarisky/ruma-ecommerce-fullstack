import 'server-only';
import {
  DEFAULT_CUTOUT_CM,
  MAX_ROOM_DIM_CM,
  MIN_ARM_CM,
  MIN_CUTOUT_CM,
  ROOM_DIM_STEP_CM,
  snapCm,
} from '@/lib/moodboard/floorplan';
import { createClient } from '@/lib/supabase/server';
import {
  canvasNodesSchema,
  canvasStateSchema,
  MAX_MOODBOARD_ITEMS,
  roomCutoutCornerSchema,
  roomShapeSchema,
  type StructuredCanvasState,
} from '@/lib/validators/moodboard';
import type { MoodboardCanvasNode, UserMoodboard } from '@/types/catalog';
import type { Json, Tables } from '@/types/database';

type MoodboardRow = Tables<'moodboards'>;

function salvageNodes(rawNodes: unknown[]): MoodboardCanvasNode[] {
  const validNodes: MoodboardCanvasNode[] = [];
  for (const item of rawNodes.slice(0, MAX_MOODBOARD_ITEMS)) {
    if (!item || typeof item !== 'object' || Array.isArray(item)) continue;
    const obj = item as Record<string, unknown>;
    const candidate = {
      instanceId: typeof obj.instanceId === 'string' ? obj.instanceId : '',
      productId: typeof obj.productId === 'string' ? obj.productId : '',
      variantId: typeof obj.variantId === 'string' ? obj.variantId : null,
      x: Number(obj.x ?? 60),
      y: Number(obj.y ?? 60),
      scale: Number(obj.scale ?? 1),
      rotation: Math.round(Number(obj.rotation ?? 0)),
      zIndex: Math.round(Number(obj.zIndex ?? 10)),
    };
    const single = canvasNodesSchema.safeParse([candidate]);
    if (single.success && single.data[0]) {
      validNodes.push(single.data[0]);
    }
  }
  return validNodes;
}

export function parseSafeCanvasState(json: Json): StructuredCanvasState {
  const parsed = canvasStateSchema.safeParse(json);
  if (parsed.success) {
    return parsed.data;
  }

  if (Array.isArray(json)) {
    return {
      nodes: salvageNodes(json),
      roomShape: 'rectangle',
      cutoutCorner: 'top-right',
      cutoutWidthCm: DEFAULT_CUTOUT_CM,
      cutoutLengthCm: DEFAULT_CUTOUT_CM,
    };
  }

  if (json && typeof json === 'object') {
    const obj = json as Record<string, unknown>;
    const shapeParsed = roomShapeSchema.safeParse(obj.roomShape);
    const cornerParsed = roomCutoutCornerSchema.safeParse(obj.cutoutCorner);
    const rawCutoutW = Number(obj.cutoutWidthCm);
    const rawCutoutL = Number(obj.cutoutLengthCm);
    const maxCutout = MAX_ROOM_DIM_CM - MIN_ARM_CM;

    return {
      nodes: Array.isArray(obj.nodes) ? salvageNodes(obj.nodes) : [],
      roomShape: shapeParsed.success ? shapeParsed.data : 'rectangle',
      cutoutCorner: cornerParsed.success ? cornerParsed.data : 'top-right',
      cutoutWidthCm: Number.isFinite(rawCutoutW)
        ? Math.min(
            maxCutout,
            Math.max(MIN_CUTOUT_CM, snapCm(rawCutoutW, ROOM_DIM_STEP_CM))
          )
        : DEFAULT_CUTOUT_CM,
      cutoutLengthCm: Number.isFinite(rawCutoutL)
        ? Math.min(
            maxCutout,
            Math.max(MIN_CUTOUT_CM, snapCm(rawCutoutL, ROOM_DIM_STEP_CM))
          )
        : DEFAULT_CUTOUT_CM,
    };
  }

  return {
    nodes: [],
    roomShape: 'rectangle',
    cutoutCorner: 'top-right',
    cutoutWidthCm: DEFAULT_CUTOUT_CM,
    cutoutLengthCm: DEFAULT_CUTOUT_CM,
  };
}

export function mapMoodboardRow(row: MoodboardRow): UserMoodboard {
  const parsed = parseSafeCanvasState(row.canvas_state);
  return {
    id: row.id,
    title: row.title,
    roomWidthCm: row.room_width_cm,
    roomLengthCm: row.room_length_cm,
    roomShape: parsed.roomShape,
    cutoutCorner: parsed.cutoutCorner,
    cutoutWidthCm: parsed.cutoutWidthCm,
    cutoutLengthCm: parsed.cutoutLengthCm,
    canvasState: parsed.nodes,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export async function getUserMoodboards(): Promise<UserMoodboard[]> {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return [];
    }

    const { data, error } = await supabase
      .from('moodboards')
      .select(
        'id, user_id, title, room_width_cm, room_length_cm, canvas_state, created_at, updated_at'
      )
      .eq('user_id', user.id)
      .order('updated_at', { ascending: false });

    if (error) {
      console.error('[queries/moodboards] Failed to load moodboards:', error.message);
      return [];
    }

    return (data ?? []).map(mapMoodboardRow);
  } catch (err) {
    console.error('[queries/moodboards] Unexpected error:', err);
    return [];
  }
}

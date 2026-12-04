import 'server-only';
import { createClient } from '@/lib/supabase/server';
import { canvasStateSchema } from '@/lib/validators/moodboard';
import type { MoodboardCanvasNode, UserMoodboard } from '@/types/catalog';
import type { Json, Tables } from '@/types/database';

type MoodboardRow = Tables<'moodboards'>;

export function parseSafeCanvasState(json: Json): MoodboardCanvasNode[] {
  const parsed = canvasStateSchema.safeParse(json);
  if (parsed.success) {
    return parsed.data;
  }
  if (!Array.isArray(json)) return [];
  const validNodes: MoodboardCanvasNode[] = [];
  for (const item of json.slice(0, 50)) {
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
    const single = canvasStateSchema.safeParse([candidate]);
    if (single.success && single.data[0]) {
      validNodes.push(single.data[0]);
    }
  }
  return validNodes;
}

export function mapMoodboardRow(row: MoodboardRow): UserMoodboard {
  return {
    id: row.id,
    title: row.title,
    roomWidthCm: row.room_width_cm,
    roomLengthCm: row.room_length_cm,
    canvasState: parseSafeCanvasState(row.canvas_state),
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

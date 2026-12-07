import 'server-only';
import { randomBytes } from 'node:crypto';
import { revalidatePath } from 'next/cache';
import type { SupabaseClient } from '@supabase/supabase-js';
import type { Database } from '@/types/database';

export function slugifyBlogTitle(title: string): string {
  const base = title
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 100);
  return base || `artikel-${randomBytes(3).toString('hex')}`;
}

export async function validateRelatedProductIds(
  admin: SupabaseClient<Database>,
  rawIds: string[]
): Promise<
  | { ok: true; uniqueIds: string[] }
  | { ok: false; error: string }
> {
  const uniqueIds = Array.from(new Set(rawIds));
  if (uniqueIds.length === 0) {
    return { ok: true, uniqueIds: [] };
  }

  const { data: rows, error } = await admin
    .from('products')
    .select('id')
    .in('id', uniqueIds);

  if (error) {
    console.error('[admin/blog] Related products check error:', error.message);
    return {
      ok: false,
      error: 'Gagal memverifikasi daftar produk terkait.',
    };
  }

  const validSet = new Set((rows ?? []).map((row) => row.id));
  for (const id of uniqueIds) {
    if (!validSet.has(id)) {
      return {
        ok: false,
        error: 'Terdapat produk terkait yang tidak ditemukan di katalog.',
      };
    }
  }

  return { ok: true, uniqueIds };
}

export function revalidateBlogRoutes(
  slugs: (string | null | undefined)[] = []
) {
  revalidatePath('/');
  revalidatePath('/blog');
  revalidatePath('/blog/[slug]', 'page');
  for (const slug of slugs) {
    if (slug) {
      revalidatePath(`/blog/${slug}`);
    }
  }
  revalidatePath('/admin/blog');
  revalidatePath('/sitemap.xml');
}

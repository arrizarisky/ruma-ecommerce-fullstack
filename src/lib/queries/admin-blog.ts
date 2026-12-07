import 'server-only';
import type { SupabaseClient } from '@supabase/supabase-js';
import { createClient } from '@/lib/supabase/server';
import type {
  AdminBlogPagePayload,
  AdminBlogPostDTO,
  AdminBlogProductOption,
} from '@/types/admin-blog';
import type { Database, Json } from '@/types/database';

function getFirstGalleryUrl(gallery: Json): string {
  if (!Array.isArray(gallery)) return '/images/banner-wood-chair.webp';
  for (const item of gallery) {
    if (
      item &&
      typeof item === 'object' &&
      !Array.isArray(item) &&
      typeof (item as Record<string, unknown>).url === 'string'
    ) {
      const url = (item as Record<string, unknown>).url as string;
      if (url.trim().length > 0) return url;
    }
  }
  return '/images/banner-wood-chair.webp';
}

/**
 * Fetches all `blog_posts` (published and draft) and compact active products
 * using an already-authorized Supabase client (either SSR `server.ts` under RLS
 * or an admin route handler client after `verifyAdminSession()`).
 */
export async function fetchAdminBlogPageDataWithClient(
  supabase: SupabaseClient<Database>
): Promise<AdminBlogPagePayload> {
  const [postsRes, productsRes] = await Promise.all([
    supabase
      .from('blog_posts')
      .select(
        'id, slug, title, excerpt, content_markdown, cover_image_url, category, author_name, read_time_minutes, related_product_ids, is_published, published_at, created_at'
      )
      .order('published_at', { ascending: false })
      .order('created_at', { ascending: false }),
    supabase
      .from('products')
      .select(
        `
        id,
        name,
        slug,
        base_price,
        gallery,
        categories (
          name
        ),
        product_variants (
          image_url,
          created_at
        )
      `
      )
      .eq('is_active', true)
      .order('name', { ascending: true }),
  ]);

  if (postsRes.error || productsRes.error) {
    console.error(
      '[queries/admin-blog] Failed loading admin blog data:',
      postsRes.error?.message ?? productsRes.error?.message
    );
    return { posts: [], products: [] };
  }

  const posts: AdminBlogPostDTO[] = (postsRes.data ?? []).map((row) => ({
    id: row.id,
    slug: row.slug,
    title: row.title,
    excerpt: row.excerpt,
    content_markdown: row.content_markdown,
    cover_image_url: row.cover_image_url,
    category: row.category,
    author_name: row.author_name,
    read_time_minutes: row.read_time_minutes,
    related_product_ids: row.related_product_ids ?? [],
    is_published: row.is_published,
    published_at: row.published_at,
    created_at: row.created_at,
  }));

  const products: AdminBlogProductOption[] = (productsRes.data ?? []).map(
    (prod) => {
      const catObj = Array.isArray(prod.categories)
        ? prod.categories[0]
        : prod.categories;
      const sortedVariants = [...(prod.product_variants ?? [])].sort((a, b) =>
        a.created_at.localeCompare(b.created_at)
      );

      return {
        id: prod.id,
        name: prod.name,
        slug: prod.slug,
        category_name: catObj?.name ?? 'Furnitur',
        base_price: prod.base_price,
        thumbnail_url:
          sortedVariants[0]?.image_url ?? getFirstGalleryUrl(prod.gallery),
      };
    }
  );

  return { posts, products };
}

/**
 * Loads admin blog posts and active product selector options for `/admin/blog`
 * strictly via `@supabase/ssr` under RLS (`public.is_admin()`).
 */
export async function getAdminBlogPageData(): Promise<AdminBlogPagePayload> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { posts: [], products: [] };
  }

  const { data: profile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .maybeSingle();

  if (profile?.role !== 'admin') {
    return { posts: [], products: [] };
  }

  return fetchAdminBlogPageDataWithClient(supabase);
}

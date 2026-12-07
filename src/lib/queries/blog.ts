import 'server-only';
import { cache } from 'react';
import { createClient } from '@/lib/supabase/server';
import type { BlogPostDetail, BlogPostSummary } from '@/types/catalog';
import type { Tables } from '@/types/database';
import { getProductsByIds } from './products';

type BlogPostRow = Tables<'blog_posts'>;

function mapBlogSummary(row: BlogPostRow): BlogPostSummary {
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    excerpt: row.excerpt,
    coverImageUrl: row.cover_image_url,
    category: row.category,
    authorName: row.author_name,
    readTimeMinutes: row.read_time_minutes,
    relatedProductIds: row.related_product_ids ?? [],
    publishedAt: row.published_at,
  };
}

export async function getPublishedBlogPosts(filters?: {
  category?: string;
  q?: string;
  limit?: number;
}): Promise<BlogPostSummary[]> {
  try {
    const supabase = await createClient();
    let query = supabase
      .from('blog_posts')
      .select(
        'id, slug, title, excerpt, content_markdown, cover_image_url, category, author_name, read_time_minutes, related_product_ids, is_published, published_at, created_at'
      )
      .eq('is_published', true)
      .order('published_at', { ascending: false })
      .order('created_at', { ascending: false });

    if (filters?.category && filters.category.toLowerCase() !== 'semua') {
      query = query.ilike('category', filters.category);
    }
    if (filters?.limit && !filters?.q) {
      query = query.limit(filters.limit);
    }

    const { data, error } = await query;

    if (error) {
      console.error('[queries/blog] Failed to load blog posts:', error.message);
      return [];
    }

    let posts = (data ?? []).map(mapBlogSummary);

    if (filters?.q) {
      const q = filters.q.trim().toLowerCase();
      posts = posts.filter(
        (post) =>
          post.title.toLowerCase().includes(q) ||
          post.excerpt.toLowerCase().includes(q) ||
          post.category.toLowerCase().includes(q) ||
          post.authorName.toLowerCase().includes(q)
      );
      if (filters.limit) {
        posts = posts.slice(0, filters.limit);
      }
    }

    return posts;
  } catch (err) {
    console.error('[queries/blog] Unexpected error loading blog posts:', err);
    return [];
  }
}

export async function getPublishedBlogCategories(): Promise<string[]> {
  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from('blog_posts')
      .select('category')
      .eq('is_published', true)
      .order('category', { ascending: true });

    if (error) {
      console.error(
        '[queries/blog] Failed to load blog categories:',
        error.message
      );
      return [];
    }

    const seen = new Map<string, string>();
    for (const row of data ?? []) {
      const label = row.category.trim();
      if (!label) continue;
      const key = label.toLowerCase();
      if (!seen.has(key)) {
        seen.set(key, label);
      }
    }

    return Array.from(seen.values()).sort((a, b) => a.localeCompare(b, 'id'));
  } catch (err) {
    console.error(
      '[queries/blog] Unexpected error loading blog categories:',
      err
    );
    return [];
  }
}

export const getBlogPostBySlug = cache(
  async (slug: string): Promise<BlogPostDetail | null> => {
    try {
      const supabase = await createClient();
      const { data, error } = await supabase
        .from('blog_posts')
        .select(
          'id, slug, title, excerpt, content_markdown, cover_image_url, category, author_name, read_time_minutes, related_product_ids, is_published, published_at, created_at'
        )
        .eq('slug', slug)
        .eq('is_published', true)
        .maybeSingle();

      if (error) {
        console.error('[queries/blog] Failed to load blog post:', error.message);
        return null;
      }

      if (!data) return null;

      const relatedIds = data.related_product_ids ?? [];
      const relatedProducts = await getProductsByIds(relatedIds);

      return {
        ...mapBlogSummary(data),
        contentMarkdown: data.content_markdown,
        relatedProducts,
      };
    } catch (err) {
      console.error('[queries/blog] Unexpected error loading blog post:', err);
      return null;
    }
  }
);

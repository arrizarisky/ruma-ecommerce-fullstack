import type { MetadataRoute } from 'next';
import { getSiteUrl } from '@/lib/site-url';
import { createClient } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const siteUrl = getSiteUrl();
  const now = new Date();

  const staticEntries: MetadataRoute.Sitemap = [
    {
      url: `${siteUrl}/`,
      lastModified: now,
      changeFrequency: 'daily',
      priority: 1.0,
    },
    {
      url: `${siteUrl}/catalog`,
      lastModified: now,
      changeFrequency: 'daily',
      priority: 0.9,
    },
    {
      url: `${siteUrl}/blog`,
      lastModified: now,
      changeFrequency: 'weekly',
      priority: 0.8,
    },
    {
      url: `${siteUrl}/about`,
      lastModified: now,
      changeFrequency: 'monthly',
      priority: 0.7,
    },
    {
      url: `${siteUrl}/track`,
      lastModified: now,
      changeFrequency: 'monthly',
      priority: 0.5,
    },
  ];

  try {
    const supabase = await createClient();
    const [productsRes, blogRes] = await Promise.all([
      supabase
        .from('products')
        .select('slug, updated_at')
        .eq('is_active', true)
        .order('updated_at', { ascending: false }),
      supabase
        .from('blog_posts')
        .select('slug, published_at')
        .eq('is_published', true)
        .order('published_at', { ascending: false }),
    ]);

    const productEntries: MetadataRoute.Sitemap = (productsRes.data ?? []).map(
      (product) => ({
        url: `${siteUrl}/products/${product.slug}`,
        lastModified: product.updated_at ? new Date(product.updated_at) : now,
        changeFrequency: 'weekly',
        priority: 0.85,
      })
    );

    const blogEntries: MetadataRoute.Sitemap = (blogRes.data ?? []).map(
      (post) => ({
        url: `${siteUrl}/blog/${post.slug}`,
        lastModified: post.published_at ? new Date(post.published_at) : now,
        changeFrequency: 'monthly',
        priority: 0.7,
      })
    );

    return [...staticEntries, ...productEntries, ...blogEntries];
  } catch (err) {
    console.error('[sitemap] Failed querying dynamic URLs:', err);
    return staticEntries;
  }
}

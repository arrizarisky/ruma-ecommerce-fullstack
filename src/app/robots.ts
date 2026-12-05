import type { MetadataRoute } from 'next';
import { getSiteUrl } from '@/lib/site-url';

export default function robots(): MetadataRoute.Robots {
  const siteUrl = getSiteUrl();

  return {
    rules: [
      {
        userAgent: '*',
        allow: ['/', '/catalog', '/products/', '/blog', '/about', '/track'],
        disallow: ['/admin', '/account', '/checkout', '/orders', '/api'],
      },
    ],
    sitemap: `${siteUrl}/sitemap.xml`,
  };
}

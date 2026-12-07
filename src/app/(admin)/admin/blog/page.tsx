import type { Metadata } from 'next';
import { BlogManagerView } from '@/components/admin/BlogManagerView';
import { getAdminBlogPageData } from '@/lib/queries/admin-blog';

export const metadata: Metadata = {
  title: 'Admin Blog & Jurnal | Ruma.',
  description:
    'Kelola artikel editorial Blog & Jurnal RUMA, unggah gambar sampul, atur status terbit/draf, dan tautkan produk terkait.',
};

export default async function AdminBlogPage() {
  const { posts, products } = await getAdminBlogPageData();

  return (
    <BlogManagerView
      initialPosts={posts}
      catalogProducts={products}
    />
  );
}

import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { BlogArticleView } from '@/components/blog/BlogArticleView';
import {
  getBlogPostBySlug,
  getPublishedBlogCategories,
  getPublishedBlogPosts,
} from '@/lib/queries/blog';

export async function generateMetadata(
  props: PageProps<'/blog/[slug]'>
): Promise<Metadata> {
  const { slug } = await props.params;
  const post = await getBlogPostBySlug(slug);

  if (!post) {
    notFound();
  }

  return {
    title: `${post.title} | Ruma Journal`,
    description: post.excerpt,
  };
}

export default async function BlogDetailPage(
  props: PageProps<'/blog/[slug]'>
) {
  const { slug } = await props.params;

  const [post, allPosts, categories] = await Promise.all([
    getBlogPostBySlug(slug),
    getPublishedBlogPosts({ limit: 6 }),
    getPublishedBlogCategories(),
  ]);

  if (!post) {
    notFound();
  }

  const otherPosts = allPosts.filter((item) => item.slug !== post.slug);

  return (
    <BlogArticleView
      post={post}
      otherPosts={otherPosts}
      categories={categories}
    />
  );
}

import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, BookOpen, Calendar, ChevronRight, Clock, Home } from 'lucide-react';
import { ImageWithSkeleton } from '@/components/layout/ImageWithSkeleton';
import { formatDate } from '@/lib/formatters';
import { getPublishedBlogPosts } from '@/lib/queries/blog';
import {
  blogSearchParamsSchema,
  cleanSearchParams,
} from '@/lib/validators/catalog';

export const metadata: Metadata = {
  title: 'Ruma Journal — Artikel & Inspirasi Ruang Kompak | Ruma.',
  description:
    'Kumpulan panduan menata kamar kos, apartemen studio, pemilihan material kayu solid, dan perawatan furnitur multifungsi RUMA.',
};

const CATEGORIES = ['Semua', 'Sofa', 'Materials', 'Design', 'Space Saving'];

export default async function BlogIndexPage(props: PageProps<'/blog'>) {
  const rawSearch = await props.searchParams;
  const parsed = blogSearchParamsSchema.safeParse(cleanSearchParams(rawSearch));
  const activeCategory = parsed.success ? parsed.data.category : undefined;
  const searchQuery = parsed.success ? parsed.data.q : undefined;

  const posts = await getPublishedBlogPosts({
    category: activeCategory,
    q: searchQuery,
  });

  return (
    <div className="min-h-screen bg-white text-[#18181B]">
      {/* Header Banner */}
      <div className="relative bg-[#F9FAFB] border-b border-[#F0F0F0] py-10 sm:py-16 text-center overflow-hidden">
        <div className="max-w-4xl mx-auto px-4 space-y-3">
          <div className="inline-flex items-center gap-2 text-xs font-bold text-[#1E3A2B] bg-[#1E3A2B]/10 px-3.5 py-1.5 rounded-full">
            <BookOpen className="w-3.5 h-3.5" />
            <span>Ruma Editorial Journal</span>
          </div>
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-black text-[#18181B] tracking-tight">
            Inspirasi &amp; Panduan <span className="text-[#1E3A2B]">Ruang Kompak</span>
          </h1>
          <p className="text-xs sm:text-sm md:text-base text-[#52525B] max-w-2xl mx-auto">
            Tips praktis memaksimalkan ruang terbatas kamar kos &amp; apartemen
            studio bersama kurator desain interior RUMA.
          </p>
          <div className="flex items-center justify-center gap-2 text-xs text-[#71717A] pt-1">
            <Link href="/" className="hover:text-[#1E3A2B] flex items-center gap-1">
              <Home className="w-3.5 h-3.5" />
              <span>Home</span>
            </Link>
            <ChevronRight className="w-3.5 h-3.5 text-[#A1A1AA]" />
            <span className="font-semibold text-[#18181B]">Blog</span>
          </div>
        </div>
      </div>

      {/* Filter Pills */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        <div className="flex flex-wrap items-center justify-center gap-2.5 mb-10">
          {CATEGORIES.map((cat) => {
            const isSelected =
              (cat === 'Semua' && !activeCategory) ||
              activeCategory?.toLowerCase() === cat.toLowerCase();
            const href =
              cat === 'Semua'
                ? '/blog'
                : `/blog?category=${encodeURIComponent(cat)}`;
            return (
              <Link
                key={cat}
                href={href}
                className={`px-4 py-2 rounded-full text-xs sm:text-sm font-bold transition-colors ${
                  isSelected
                    ? 'bg-[#1E3A2B] text-white shadow-xs'
                    : 'bg-[#F4F4F5] text-[#52525B] hover:bg-[#EAEAEA] hover:text-[#18181B]'
                }`}
              >
                {cat}
              </Link>
            );
          })}
        </div>

        {posts.length === 0 ? (
          <div className="bg-[#F9FAFB] rounded-3xl p-12 text-center border border-[#EAEAEA] max-w-md mx-auto space-y-3">
            <h2 className="text-base font-bold text-[#18181B]">
              Belum Ada Artikel yang Cocok
            </h2>
            <p className="text-xs text-[#71717A]">
              Coba pilih kategori lain atau kembali ke semua artikel editorial
              RUMA.
            </p>
            <Link
              href="/blog"
              className="inline-block px-5 py-2.5 rounded-full bg-[#1E3A2B] text-white text-xs font-bold"
            >
              Tampilkan Semua Artikel
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {posts.map((post) => (
              <Link
                key={post.id}
                href={`/blog/${post.slug}`}
                className="group flex flex-col bg-white rounded-3xl overflow-hidden border border-[#EAEAEA] hover:shadow-md transition-all"
              >
                <div className="relative aspect-[16/10] bg-[#F4F4F5] overflow-hidden">
                  <ImageWithSkeleton
                    src={post.coverImageUrl}
                    alt={post.title}
                    objectFit="cover"
                    sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    className="group-hover:scale-105 transition-transform duration-500"
                  />
                  <span className="absolute bottom-3 left-3 bg-[#FAB836] text-[#18181B] font-bold text-xs px-3 py-1 rounded-full shadow-xs z-10 flex items-center gap-1.5">
                    <Calendar className="w-3 h-3" />
                    <span>{formatDate(post.publishedAt)}</span>
                  </span>
                </div>

                <div className="p-6 flex flex-col flex-1">
                  <div className="flex items-center gap-2 text-xs font-semibold mb-2">
                    <span className="px-2.5 py-0.5 rounded-full bg-[#EBF1EC] text-[#1E3A2B] font-bold">
                      {post.category}
                    </span>
                    <span className="text-gray-300">•</span>
                    <span className="text-gray-500 flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {post.readTimeMinutes} min baca
                    </span>
                  </div>

                  <h2 className="font-extrabold text-base sm:text-lg text-[#18181B] group-hover:text-[#1E3A2B] transition-colors mb-2 leading-snug">
                    {post.title}
                  </h2>

                  <p className="text-xs sm:text-sm text-[#71717A] leading-relaxed mb-4 flex-1 line-clamp-3">
                    {post.excerpt}
                  </p>

                  <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#1E3A2B] underline underline-offset-4">
                    <span>Read More</span>
                    <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

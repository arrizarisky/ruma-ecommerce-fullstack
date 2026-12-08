import type { Metadata } from 'next';
import Link from 'next/link';
import {
  ArrowRightIcon,
  BookOpenIcon,
  CalendarIcon,
  ChevronRightIcon,
  ClockTimerIcon,
  HomeIcon,
  SearchIcon,
} from '@/components/ui/RumaIcons';
import { ImageWithSkeleton } from '@/components/layout/ImageWithSkeleton';
import { formatDate } from '@/lib/formatters';
import {
  getPublishedBlogCategories,
  getPublishedBlogPosts,
} from '@/lib/queries/blog';
import {
  blogSearchParamsSchema,
  cleanSearchParams,
} from '@/lib/validators/catalog';

export const metadata: Metadata = {
  title: 'Ruma Journal — Artikel & Inspirasi Ruang Kompak | Ruma.',
  description:
    'Kumpulan panduan menata kamar kos, apartemen studio, pemilihan material kayu solid, dan perawatan furnitur multifungsi RUMA.',
};

export default async function BlogIndexPage(props: PageProps<'/blog'>) {
  const rawSearch = await props.searchParams;
  const parsed = blogSearchParamsSchema.safeParse(cleanSearchParams(rawSearch));
  const activeCategory = parsed.success ? parsed.data.category : undefined;
  const searchQuery = parsed.success ? parsed.data.q : undefined;

  const [posts, dbCategories] = await Promise.all([
    getPublishedBlogPosts({
      category: activeCategory,
      q: searchQuery,
    }),
    getPublishedBlogCategories(),
  ]);

  const categoryPills = ['Semua', ...dbCategories];

  return (
    <div className="min-h-screen bg-white text-[#1A241E]">
      {/* Header Banner */}
      <div className="relative bg-[#FAFAF7] border-b border-[#F3F4F6] py-10 sm:py-16 text-center overflow-hidden">
        <div className="max-w-4xl mx-auto px-4 space-y-3">
          <div className="inline-flex items-center gap-2 text-xs font-bold text-[#DB9558] bg-[#FFFBEB] border border-[#FEF3C7] px-3.5 py-1.5 rounded-full">
            <BookOpenIcon className="w-3.5 h-3.5" />
            <span>Ruma Editorial Journal</span>
          </div>
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-black text-[#1A241E] tracking-tight">
            Inspirasi &amp; Panduan{' '}
            <span className="text-[#DB9558]">Ruang Kompak</span>
          </h1>
          <p className="text-xs sm:text-sm md:text-base text-[#4B5563] max-w-2xl mx-auto">
            Tips praktis memaksimalkan ruang terbatas kamar kos &amp; apartemen
            studio bersama kurator desain interior RUMA.
          </p>
          <div className="flex items-center justify-center gap-2 text-xs text-[#6B7280] pt-1">
            <Link
              href="/"
              className="hover:text-[#1A241E] flex items-center gap-1"
            >
              <HomeIcon className="w-3.5 h-3.5" />
              <span>Home</span>
            </Link>
            <ChevronRightIcon className="w-3.5 h-3.5 text-[#9CA3AF]" />
            <span className="font-semibold text-[#1A241E]">Blog</span>
          </div>
        </div>
      </div>

      {/* Filter Pills & Search */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-10">
          <div className="flex flex-wrap items-center justify-center md:justify-start gap-2">
            {categoryPills.map((cat) => {
              const isSelected =
                (cat === 'Semua' && !activeCategory) ||
                activeCategory?.toLowerCase() === cat.toLowerCase();
              const params = new URLSearchParams();
              if (cat !== 'Semua') {
                params.set('category', cat);
              }
              if (searchQuery) {
                params.set('q', searchQuery);
              }
              const qs = params.toString();
              const href = qs ? `/blog?${qs}` : '/blog';

              return (
                <Link
                  key={cat}
                  href={href}
                  className={`px-4 py-2 rounded-full text-xs sm:text-sm font-bold transition-colors ${
                    isSelected
                      ? 'bg-[#1A241E] text-white shadow-xs'
                      : 'bg-[#FCFBF8] text-[#4B5563] border border-[#E5E7EB] hover:bg-[#F3F4F6] hover:text-[#1A241E]'
                  }`}
                >
                  {cat}
                </Link>
              );
            })}
          </div>

          <form
            action="/blog"
            method="get"
            className="relative w-full md:w-72 shrink-0"
          >
            {activeCategory && (
              <input type="hidden" name="category" value={activeCategory} />
            )}
            <SearchIcon className="w-4 h-4 text-[#9CA3AF] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              name="q"
              defaultValue={searchQuery ?? ''}
              placeholder="Cari artikel jurnal RUMA..."
              className="w-full pl-9 pr-4 py-2 rounded-full border border-[#E5E7EB] bg-[#FAFAF7] text-xs sm:text-sm text-[#1A241E] placeholder:text-[#9CA3AF] focus:outline-none focus:bg-white focus:border-[#1A241E]"
            />
          </form>
        </div>

        {posts.length === 0 ? (
          <div className="bg-[#FCFBF8] rounded-3xl p-12 text-center border border-[#F3F4F6] max-w-md mx-auto space-y-3">
            <h2 className="text-base font-bold text-[#1A241E]">
              Belum Ada Artikel yang Cocok
            </h2>
            <p className="text-xs text-[#6B7280]">
              Coba pilih kategori lain atau kembali ke semua artikel editorial
              RUMA.
            </p>
            <Link
              href="/blog"
              className="inline-block px-5 py-2.5 rounded-full bg-[#1A241E] text-white text-xs font-bold"
            >
              Tampilkan Semua Artikel
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {posts.map((post, idx) => (
              <Link
                key={post.id}
                href={`/blog/${post.slug}`}
                className="group flex flex-col bg-white rounded-3xl overflow-hidden border border-[#F3F4F6] hover:border-[#E5E7EB] hover:shadow-md transition-all"
              >
                <div className="relative aspect-[16/10] bg-[#F3F4F6] overflow-hidden">
                  <ImageWithSkeleton
                    src={post.coverImageUrl}
                    alt={post.title}
                    objectFit="cover"
                    sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    className="group-hover:scale-105 transition-transform duration-500"
                  />
                  <span className="absolute bottom-3 left-3 bg-white/90 text-[#1A241E] font-bold text-xs px-3 py-1 rounded-full shadow-xs border border-[#F3F4F6] z-10 flex items-center gap-1.5">
                    <CalendarIcon className="w-3 h-3 text-[#DB9558]" />
                    <span>{formatDate(post.publishedAt)}</span>
                  </span>
                </div>

                <div className="p-6 flex flex-col flex-1">
                  <div className="flex items-center gap-2 text-xs font-semibold mb-2">
                    <span
                      className={`px-2.5 py-0.5 rounded-full font-bold ${
                        idx % 2 === 0
                          ? 'bg-[#FFFBEB] text-[#DB9558]'
                          : 'bg-[#ECFDF5] text-[#97A87A]'
                      }`}
                    >
                      {post.category}
                    </span>
                    <span className="text-[#D1D5DB]">•</span>
                    <span className="text-[#6B7280] flex items-center gap-1">
                      <ClockTimerIcon className="w-3 h-3 text-[#9CA3AF]" />
                      {post.readTimeMinutes} min baca
                    </span>
                  </div>

                  <h2 className="font-extrabold text-base sm:text-lg text-[#1A241E] group-hover:text-[#DB9558] transition-colors mb-2 leading-snug">
                    {post.title}
                  </h2>

                  <p className="text-xs sm:text-sm text-[#6B7280] leading-relaxed mb-4 flex-1 line-clamp-3">
                    {post.excerpt}
                  </p>

                  <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#1A241E] group-hover:text-[#DB9558] underline underline-offset-4">
                    <span>Read More</span>
                    <ArrowRightIcon className="w-3.5 h-3.5 text-[#DB9558] group-hover:translate-x-1 transition-transform" />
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

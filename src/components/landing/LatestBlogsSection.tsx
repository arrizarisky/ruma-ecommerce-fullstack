import Link from 'next/link';
import {
  ArrowRightIcon,
  BookOpenIcon,
  CalendarIcon,
  ClockTimerIcon,
} from '@/components/ui/RumaIcons';
import { ImageWithSkeleton } from '@/components/layout/ImageWithSkeleton';
import { formatDate } from '@/lib/formatters';
import type { BlogPostSummary } from '@/types/catalog';

interface LatestBlogsSectionProps {
  posts: BlogPostSummary[];
}

export function LatestBlogsSection({ posts }: LatestBlogsSectionProps) {
  return (
    <section
      id="news-blogs-section"
      className="py-7 sm:py-12 md:py-24 px-3 sm:px-6 md:px-8 lg:px-12 max-w-7xl mx-auto bg-white border-b border-[#F3F4F6]"
    >
      {/* Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 md:gap-6 mb-6 sm:mb-10 md:mb-16">
        <div>
          <div className="flex items-center gap-2 mb-1.5 md:mb-2.5">
            <span className="w-4 md:w-6 h-[2.5px] bg-[#DB9558] rounded-full inline-block" />
            <span className="text-xs md:text-sm font-bold text-[#DB9558] tracking-wide">
              News &amp; Blogs • Ruma Journal
            </span>
          </div>

          <h2 className="text-lg sm:text-2xl md:text-4xl lg:text-[44px] font-black text-[#1A241E] tracking-tight leading-tight">
            Our Latest <br className="hidden sm:block" />
            <span className="text-[#1A241E]">News &amp; Blogs</span>
          </h2>

          <p className="text-xs md:text-sm text-[#6B7280] mt-1.5 md:mt-2.5 max-w-xl leading-relaxed line-clamp-2 md:line-clamp-none">
            Inspirasi penataan ruang kompak, tips furnitur multifungsi pintar,
            dan panduan memilih perabotan hemat ruang untuk kos &amp; apartemen
            studio.
          </p>
        </div>

        <Link
          href="/blog"
          className="px-4 py-2 md:px-7 md:py-3 rounded-full bg-[#1A241E] hover:bg-[#1A241E]/90 text-white text-xs md:text-sm font-bold transition-all duration-200 shadow-xs hover:shadow-md self-start sm:self-auto shrink-0 flex items-center gap-1.5 md:gap-2"
        >
          <BookOpenIcon className="w-3.5 h-3.5 md:w-4 md:h-4 text-[#DB9558]" />
          <span>View All Blogs</span>
        </Link>
      </div>

      {/* Horizontal Snap-Scroll on Mobile, 3-Column Grid on Desktop */}
      {posts.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-[#E5E7EB] bg-[#FAFAF7] py-12 px-6 text-center space-y-2">
          <BookOpenIcon className="w-8 h-8 text-[#DB9558] mx-auto" />
          <p className="text-sm font-bold text-[#1A241E]">
            Belum Ada Artikel Jurnal Terbit
          </p>
          <p className="text-xs text-[#6B7280]">
            Artikel inspirasi ruang kompak terbaru akan segera hadir di sini.
          </p>
        </div>
      ) : (
        <div className="flex overflow-x-auto snap-x snap-mandatory gap-3 pb-2 -mx-3 px-3 sm:-mx-6 sm:px-6 md:mx-0 md:px-0 md:overflow-visible md:grid md:grid-cols-3 md:gap-8 lg:gap-10 no-scrollbar">
          {posts.slice(0, 3).map((blog, idx) => {
            const postHref = `/blog/${blog.slug}`;
            const isAmberCategory = idx % 2 === 0;
            return (
              <article
                key={blog.id}
                className="w-[78vw] sm:w-[320px] md:w-auto shrink-0 snap-start group flex flex-col justify-between bg-white"
              >
                <div>
                  <Link
                    href={postHref}
                    className="relative aspect-[16/10] md:aspect-[16/11] w-full rounded-2xl md:rounded-3xl overflow-visible bg-[#F3F4F6] border border-[#F3F4F6] block"
                  >
                    <ImageWithSkeleton
                      src={blog.coverImageUrl}
                      alt={blog.title}
                      objectFit="cover"
                      sizes="(max-width: 768px) 78vw, 33vw"
                      className="rounded-2xl md:rounded-3xl transition-transform duration-300 group-hover:scale-[1.02]"
                      containerClassName="rounded-2xl md:rounded-3xl"
                    />

                    <div className="absolute -bottom-3 md:-bottom-3.5 left-1/2 -translate-x-1/2 bg-white/90 text-[#1A241E] text-[10px] md:text-sm font-bold px-3 py-1 md:px-4 md:py-1.5 rounded-full shadow-xs ring-3 md:ring-4 ring-white border border-[#F3F4F6] whitespace-nowrap z-10 flex items-center gap-1 md:gap-1.5">
                      <CalendarIcon className="w-3 h-3 md:w-3.5 md:h-3.5 text-[#DB9558]" />
                      <span>{formatDate(blog.publishedAt)}</span>
                    </div>
                  </Link>

                  <div className="pt-5 md:pt-8 flex flex-col items-start">
                    <div className="flex items-center gap-1.5 md:gap-2 mb-1.5 md:mb-2 text-[11px] md:text-xs font-semibold">
                      <span
                        className={`px-2 py-0.5 md:px-2.5 rounded-full font-bold ${
                          isAmberCategory
                            ? 'bg-[#FFFBEB] text-[#DB9558]'
                            : 'bg-[#ECFDF5] text-[#97A87A]'
                        }`}
                      >
                        {blog.category}
                      </span>
                      <span className="text-[#D1D5DB]">•</span>
                      <span className="text-[#6B7280] flex items-center gap-1 font-medium">
                        <ClockTimerIcon className="w-3 h-3 text-[#9CA3AF]" />
                        {blog.readTimeMinutes} min baca
                      </span>
                    </div>

                    <Link href={postHref}>
                      <h3 className="text-sm sm:text-base md:text-xl font-bold text-[#1A241E] leading-snug hover:text-[#DB9558] transition-colors line-clamp-2">
                        {blog.title}
                      </h3>
                    </Link>

                    <p className="text-xs md:text-sm text-[#6B7280] leading-relaxed mt-1.5 md:mt-3 line-clamp-2">
                      {blog.excerpt}
                    </p>
                  </div>
                </div>

                <div className="mt-2.5 md:mt-5">
                  <Link
                    href={postHref}
                    className="text-xs md:text-sm font-bold text-[#1A241E] underline underline-offset-4 hover:text-[#DB9558] transition-colors inline-flex items-center gap-1"
                  >
                    <span>Read More</span>
                    <ArrowRightIcon className="w-3.5 h-3.5 text-[#DB9558]" />
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}

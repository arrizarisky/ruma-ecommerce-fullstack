'use client';

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {
  ArrowRightIcon,
  CartBagIcon,
  ChevronRightIcon,
  HeartIcon,
  MaximizeIcon,
  StarRatingIcon,
} from '@/components/ui/RumaIcons';
import { useWishlist } from '@/components/account/WishlistContext';
import { useCart } from '@/components/checkout/CartContext';
import { ImageWithSkeleton } from '@/components/layout/ImageWithSkeleton';
import { formatDate, formatRupiah } from '@/lib/formatters';
import { isNextConfiguredImageSrc } from '@/lib/image-src';
import {
  parseBlogMarkdown,
  parseInlineFormatting,
} from '@/lib/markdown-blog';
import type { BlogPostDetail, BlogPostSummary } from '@/types/catalog';

interface BlogArticleViewProps {
  post: BlogPostDetail;
  otherPosts: BlogPostSummary[];
  categories: string[];
}

const AUTHOR_AVATAR =
  'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=300&q=80';

function FormattedText({ text }: { text: string }) {
  const segments = parseInlineFormatting(text);
  return (
    <>
      {segments.map((seg, idx) => {
        if (seg.bold) {
          return <strong key={idx}>{seg.text}</strong>;
        }
        if (seg.italic) {
          return <em key={idx}>{seg.text}</em>;
        }
        return <span key={idx}>{seg.text}</span>;
      })}
    </>
  );
}

export function BlogArticleView({
  post,
  otherPosts,
  categories,
}: BlogArticleViewProps) {
  const { isWishlisted, toggleWishlist } = useWishlist();
  const { addItem, mutatingVariantIds } = useCart();
  const [copiedLink, setCopiedLink] = useState(false);

  const parsed = parseBlogMarkdown(post.contentMarkdown);
  const firstIntroParagraph = parsed.introParagraphs[0] ?? '';
  const extraIntroParagraphs = parsed.introParagraphs.slice(1);
  const firstChar = firstIntroParagraph.charAt(0) || post.title.charAt(0) || 'R';
  const introRest = firstIntroParagraph.slice(1);
  const alsoRead = otherPosts[0] ?? null;
  const canOptimizeCover = isNextConfiguredImageSrc(post.coverImageUrl);
  const sidebarCategories = categories.includes(post.category)
    ? categories
    : [post.category, ...categories];

  const handleCopyLink = () => {
    navigator.clipboard?.writeText(window.location.href);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2200);
  };

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div className="min-h-screen bg-white text-[#1A241E]">
      {/* 1. TOP BANNER & BREADCRUMB */}
      <div className="relative bg-[#FAFAF7] border-b border-[#F3F4F6] py-10 sm:py-16 text-center overflow-hidden">
        <div
          className="absolute top-4 right-10 md:right-24 opacity-45 pointer-events-none select-none"
          aria-hidden="true"
        >
          <div className="grid grid-cols-4 gap-2.5">
            {Array.from({ length: 16 }).map((_, i) => (
              <div
                key={`dot-tr-${i}`}
                className="w-2 h-2 rounded-full bg-[#DB9558]/50"
              />
            ))}
          </div>
        </div>
        <div
          className="absolute bottom-4 left-10 md:left-24 opacity-45 pointer-events-none select-none"
          aria-hidden="true"
        >
          <div className="grid grid-cols-4 gap-2.5">
            {Array.from({ length: 16 }).map((_, i) => (
              <div
                key={`dot-bl-${i}`}
                className="w-2 h-2 rounded-full bg-[#97A87A]/50"
              />
            ))}
          </div>
        </div>

        <div className="relative z-10 max-w-4xl mx-auto px-4">
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-black text-[#1A241E] tracking-tight mb-3">
            Blog Details
          </h1>
          <div className="flex items-center justify-center gap-2 text-sm text-[#6B7280] font-medium">
            <Link href="/" className="hover:text-[#1A241E] transition-colors">
              Home
            </Link>
            <span className="text-[#9CA3AF]">/</span>
            <Link href="/blog" className="hover:text-[#1A241E] transition-colors">
              Blog
            </Link>
            <span className="text-[#9CA3AF]">/</span>
            <span className="text-[#1A241E] font-semibold">Blog Details</span>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        {/* 2. MAIN HERO IMAGE & HEADER METADATA */}
        <div className="mb-10 sm:mb-14">
          <div className="relative rounded-2xl sm:rounded-3xl overflow-hidden shadow-sm aspect-[16/9] max-h-[540px] w-full bg-[#F3F4F6] mb-6 sm:mb-8">
            <Image
              src={post.coverImageUrl}
              alt={post.title}
              fill
              unoptimized={!canOptimizeCover}
              preload
              sizes="(max-width: 1152px) 100vw, 1152px"
              className="object-cover object-center transition-transform duration-700 hover:scale-[1.02]"
            />
          </div>

          <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-2.5 mb-4">
            <span className="bg-[#1A241E] text-white text-xs font-semibold px-4 py-1.5 rounded-full shadow-2xs">
              {post.category}
            </span>
            <span className="bg-[#FFFBEB] text-[#DB9558] border border-[#FEF3C7] text-xs font-semibold px-4 py-1.5 rounded-full">
              Ruma Journal
            </span>
          </div>

          <h2 className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-[#1A241E] text-center tracking-tight max-w-3xl mx-auto leading-snug mb-5">
            {post.title}
          </h2>

          <div className="flex items-center justify-center gap-3 text-xs sm:text-sm text-[#6B7280]">
            <div className="relative w-8 h-8 sm:w-9 sm:h-9 rounded-full overflow-hidden border border-[#E5E7EB] shrink-0">
              <Image
                src={AUTHOR_AVATAR}
                alt={post.authorName}
                fill
                sizes="36px"
                className="object-cover"
              />
            </div>
            <div className="flex flex-wrap items-center justify-center gap-2">
              <span className="text-[#1A241E] font-semibold">
                Written by {post.authorName}
              </span>
              <span className="text-[#D1D5DB]">|</span>
              <span>{formatDate(post.publishedAt)}</span>
              <span className="text-[#D1D5DB]">|</span>
              <span>{post.readTimeMinutes} min Read</span>
            </div>
          </div>
        </div>

        {/* 3. ARTICLE LAYOUT WITH SHARE BAR & SIDEBAR */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 relative">
          {/* Left Sticky Share Bar */}
          <div className="hidden lg:block lg:col-span-1">
            <div className="sticky top-28 flex flex-col items-center gap-3">
              <span className="text-[11px] font-bold tracking-widest text-[#6B7280] uppercase mb-1">
                SHARE
              </span>
              <button
                type="button"
                onClick={handleCopyLink}
                className="w-9 h-9 rounded-full bg-[#1A241E] text-white flex items-center justify-center hover:bg-[#DB9558] transition-all active:scale-95 shadow-xs cursor-pointer"
                title="Salin tautan artikel"
                aria-label="Share ke Facebook"
              >
                <span className="font-bold text-sm">f</span>
              </button>
              <button
                type="button"
                onClick={handleCopyLink}
                className="w-9 h-9 rounded-full bg-[#1A241E] text-white flex items-center justify-center hover:bg-[#DB9558] transition-all active:scale-95 shadow-xs cursor-pointer"
                title="Salin tautan artikel"
                aria-label="Share ke X"
              >
                <span className="font-bold text-xs">𝕏</span>
              </button>
              <button
                type="button"
                onClick={handleCopyLink}
                className="w-9 h-9 rounded-full bg-[#1A241E] text-white flex items-center justify-center hover:bg-[#DB9558] transition-all active:scale-95 shadow-xs cursor-pointer"
                title="Salin tautan artikel"
                aria-label="Share ke LinkedIn"
              >
                <span className="font-bold text-xs">in</span>
              </button>

              {copiedLink && (
                <div className="text-[10px] text-[#97A87A] font-bold bg-[#ECFDF5] px-2 py-1 rounded-md text-center mt-2">
                  Link disalin!
                </div>
              )}
            </div>
          </div>

          {/* Center Main Content */}
          <div className="lg:col-span-7 space-y-8">
            {/* Drop-cap Intro & Supporting Intro Paragraphs */}
            {firstIntroParagraph && (
              <div className="space-y-4">
                <div className="text-[#4B5563] leading-relaxed text-sm sm:text-base">
                  <div className="float-left mr-3 mb-1 w-9 h-9 rounded-full bg-[#FCF9EA] border border-[#FDE68A] text-[#DB9558] font-black text-xl flex items-center justify-center shadow-xs select-none">
                    {firstChar.toUpperCase()}
                  </div>
                  <p className="inline">
                    <FormattedText text={introRest} />
                  </p>
                </div>

                {extraIntroParagraphs.map((paragraph, idx) => (
                  <p
                    key={`intro-p-${idx}`}
                    className="text-[#4B5563] text-sm sm:text-base leading-relaxed clear-both"
                  >
                    <FormattedText text={paragraph} />
                  </p>
                ))}
              </div>
            )}

            {parsed.introBullets.length > 0 && (
              <ul className="space-y-3.5 pt-1">
                {parsed.introBullets.map((tip, tIdx) => (
                  <li
                    key={`intro-bullet-${tIdx}`}
                    className="flex items-start gap-3 text-[#4B5563] text-sm sm:text-base leading-relaxed"
                  >
                    <div className="w-4 h-4 rounded-full bg-[#FFFBEB] border border-[#FDE68A] flex items-center justify-center shrink-0 mt-1">
                      <div className="w-2 h-2 rounded-full bg-[#DB9558]" />
                    </div>
                    <span>
                      <FormattedText text={tip} />
                    </span>
                  </li>
                ))}
              </ul>
            )}

            {/* Dynamic Markdown Sections */}
            {parsed.sections.map((sec, idx) => (
              <div key={sec.id} id={sec.id} className="scroll-mt-28 space-y-4">
                <h3 className="text-lg sm:text-xl font-bold text-[#1A241E]">
                  {sec.title}
                </h3>

                {sec.blocks.map((block, bIdx) => {
                  if (block.type === 'subheading') {
                    return (
                      <h4
                        key={`blk-sub-${bIdx}`}
                        className="text-base sm:text-lg font-bold text-[#1A241E] pt-1"
                      >
                        {block.text}
                      </h4>
                    );
                  }
                  if (block.type === 'bullets') {
                    return (
                      <ul key={`blk-list-${bIdx}`} className="space-y-3.5 pt-1">
                        {block.items.map((tip, tIdx) => (
                          <li
                            key={tIdx}
                            className="flex items-start gap-3 text-[#4B5563] text-sm sm:text-base leading-relaxed"
                          >
                            <div className="w-4 h-4 rounded-full bg-[#FFFBEB] border border-[#FDE68A] flex items-center justify-center shrink-0 mt-1">
                              <div className="w-2 h-2 rounded-full bg-[#DB9558]" />
                            </div>
                            <span>
                              <FormattedText text={tip} />
                            </span>
                          </li>
                        ))}
                      </ul>
                    );
                  }
                  return (
                    <p
                      key={`blk-p-${bIdx}`}
                      className="text-[#4B5563] text-sm sm:text-base leading-relaxed"
                    >
                      <FormattedText text={block.text} />
                    </p>
                  );
                })}

                {/* Showcase Sub-images after section 2 */}
                {idx === 1 && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                    <div className="relative rounded-2xl overflow-hidden shadow-2xs aspect-[4/3] bg-[#F3F4F6]">
                      <Image
                        src="https://images.unsplash.com/photo-1586023492125-27b2c045efd7?auto=format&fit=crop&w=800&q=80"
                        alt="Inspirasi penataan interior ruang tamu kompak"
                        fill
                        sizes="(max-width: 640px) 100vw, 320px"
                        className="object-cover hover:scale-105 transition-transform duration-500"
                      />
                    </div>
                    <div className="relative rounded-2xl overflow-hidden shadow-2xs aspect-[4/3] bg-[#F3F4F6]">
                      <Image
                        src="https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=800&q=80"
                        alt="Sofa minimalis berprofil ramping"
                        fill
                        sizes="(max-width: 640px) 100vw, 320px"
                        className="object-cover hover:scale-105 transition-transform duration-500"
                      />
                    </div>
                  </div>
                )}

                {/* Also Read Callout after section 3 */}
                {idx === 2 && alsoRead && (
                  <div className="bg-[#1A241E] text-white p-5 sm:p-6 rounded-2xl shadow-sm my-6 border-l-4 border-[#DB9558]">
                    <div className="text-xs font-bold text-[#DB9558] mb-1.5 uppercase tracking-wider">
                      Also Read :
                    </div>
                    <Link
                      href={`/blog/${alsoRead.slug}`}
                      className="text-left font-medium text-white/95 hover:text-[#DB9558] transition-colors text-sm sm:text-base group inline-flex items-center gap-1.5"
                    >
                      <span>&ldquo;{alsoRead.title}&rdquo;</span>
                      <ChevronRightIcon className="w-4 h-4 opacity-70 group-hover:translate-x-1 transition-transform inline" />
                    </Link>
                  </div>
                )}
              </div>
            ))}

            {/* Author Bio Card */}
            <div className="bg-[#FCF9EA] border border-[#FDE68A] text-[#1A241E] p-6 rounded-2xl shadow-sm flex flex-col sm:flex-row items-start sm:items-center gap-4 mt-8">
              <div className="relative w-14 h-14 rounded-full overflow-hidden border-2 border-white shrink-0">
                <Image
                  src={AUTHOR_AVATAR}
                  alt={post.authorName}
                  fill
                  sizes="56px"
                  className="object-cover"
                />
              </div>
              <div>
                <h4 className="font-extrabold text-base text-[#1A241E] mb-1">
                  {post.authorName}
                </h4>
                <p className="text-xs sm:text-sm text-[#4B5563] leading-relaxed">
                  Tim Kurasi &amp; Desain Ruang Kompak RUMA — membantu penghuni
                  kamar kos dan apartemen urban memilih furnitur multifungsi yang
                  awet dan presisi.
                </p>
              </div>
            </div>
          </div>

          {/* Right Sidebar */}
          <aside className="lg:col-span-4 space-y-8">
            <div className="sticky top-28 space-y-8">
              {/* Filter by Categories */}
              <div className="bg-white p-5 sm:p-6 rounded-2xl border border-[#F3F4F6] shadow-2xs">
                <h3 className="text-base font-extrabold text-[#1A241E] mb-4">
                  Blog Categories
                </h3>
                <div className="flex flex-wrap gap-2">
                  {sidebarCategories.map((cat) => {
                    const isSelected =
                      post.category.toLowerCase() === cat.toLowerCase();
                    return (
                      <Link
                        key={cat}
                        href={`/blog?category=${encodeURIComponent(cat)}`}
                        className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-colors ${
                          isSelected
                            ? 'bg-[#1A241E] text-white shadow-2xs'
                            : 'bg-[#FCFBF8] text-[#4B5563] border border-[#E5E7EB] hover:bg-[#F3F4F6] hover:text-[#1A241E]'
                        }`}
                      >
                        {cat}
                      </Link>
                    );
                  })}
                </div>
              </div>

              {/* Table of Content */}
              {parsed.sections.length > 0 && (
                <div className="bg-white p-5 sm:p-6 rounded-2xl border border-[#F3F4F6] shadow-2xs">
                  <h3 className="text-base font-extrabold text-[#1A241E] mb-4">
                    Table of Content
                  </h3>
                  <nav className="flex flex-col space-y-2.5 text-xs sm:text-sm">
                    {parsed.sections.map((sec) => (
                      <button
                        key={sec.id}
                        type="button"
                        onClick={() => scrollToSection(sec.id)}
                        className="text-left text-[#4B5563] hover:text-[#DB9558] transition-colors cursor-pointer py-0.5"
                      >
                        {sec.title}
                      </button>
                    ))}
                  </nav>
                </div>
              )}

              {/* Promo Banner Card */}
              <div className="relative rounded-2xl overflow-hidden aspect-[4/5] shadow-md group">
                <Image
                  src="https://images.unsplash.com/photo-1617806118233-18e1de247200?auto=format&fit=crop&w=700&q=80"
                  alt="Modern Dining and Living Furniture"
                  fill
                  sizes="(max-width: 1024px) 100vw, 360px"
                  className="object-cover group-hover:scale-105 transition-transform duration-700"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/40 to-transparent p-6 flex flex-col justify-end text-white">
                  <span className="text-xs font-semibold text-white/90 mb-1">
                    — Latest Offers
                  </span>
                  <h4 className="text-xl sm:text-2xl font-black mb-4 leading-snug">
                    <span className="text-[#DB9558]">20% Off</span> on Latest
                    Furniture
                  </h4>
                  <Link
                    href="/catalog"
                    className="inline-flex items-center justify-center gap-2 bg-[#DB9558] hover:bg-[#DB9558]/90 text-white font-bold text-xs sm:text-sm py-2.5 px-5 rounded-full transition-all active:scale-95 shadow-sm w-fit"
                  >
                    <span>Shop Now</span>
                    <ArrowRightIcon className="w-4 h-4" />
                  </Link>
                </div>
              </div>
            </div>
          </aside>
        </div>

        {/* 4. KATALOG FURNITURE TERKAIT (dari related_product_ids DB) */}
        {post.relatedProducts.length > 0 && (
          <div
            id="blog-catalog-section"
            className="mt-16 sm:mt-24 pt-10 border-t border-[#F3F4F6] scroll-mt-28"
          >
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
              <div>
                <h3 className="text-2xl sm:text-3xl font-extrabold text-[#1A241E] tracking-tight">
                  Katalog Furniture Terkait
                </h3>
              </div>
              <Link
                href="/catalog"
                className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-[#1A241E] hover:text-[#DB9558] transition-colors group"
              >
                <span>Lihat Semua Katalog</span>
                <ArrowRightIcon className="w-4 h-4 text-[#DB9558] group-hover:translate-x-1 transition-transform" />
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-7">
              {post.relatedProducts.map((prod) => {
                const priceIdr = prod.defaultVariant.price;
                const discountPercent =
                  prod.originalPrice && prod.originalPrice > priceIdr
                    ? Math.round(
                        ((prod.originalPrice - priceIdr) / prod.originalPrice) *
                          100
                      )
                    : null;
                const detailHref = `/products/${prod.slug}`;
                const wishlisted = isWishlisted(prod.id);

                return (
                  <div
                    key={prod.id}
                    className="bg-[#FCFBF8] rounded-[28px] p-4 sm:p-5 flex flex-col transition-all duration-300 hover:shadow-md border border-[#F3F4F6] group/card"
                  >
                    <div className="relative rounded-[22px] overflow-hidden bg-white aspect-[4/3] flex items-center justify-center">
                      <Link href={detailHref} className="block w-full h-full">
                        <ImageWithSkeleton
                          src={prod.defaultVariant.imageUrl}
                          alt={prod.name}
                          objectFit="cover"
                          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                          className="group-hover/card:scale-105 transition-transform duration-500"
                        />
                      </Link>

                      {discountPercent !== null && (
                        <span className="absolute top-3 left-3 bg-[#1A241E] text-white text-xs font-bold px-2.5 py-1 rounded-full shadow-xs tracking-tight pointer-events-none">
                          {discountPercent}% off
                        </span>
                      )}

                      <div className="absolute top-3 right-3 flex flex-col gap-2 z-10">
                        <button
                          type="button"
                          onClick={() => void toggleWishlist(prod)}
                          className={`w-8 h-8 rounded-full flex items-center justify-center shadow-xs cursor-pointer transition-all ${
                            wishlisted
                              ? 'bg-red-50 text-red-500 ring-1 ring-red-200'
                              : 'bg-white text-[#1A241E] hover:text-red-500 hover:bg-[#FCFBF8]'
                          }`}
                          title={wishlisted ? 'Hapus dari Wishlist' : 'Tambah ke Wishlist'}
                          aria-label={wishlisted ? `Hapus ${prod.name} dari Wishlist` : `Simpan ${prod.name} ke Wishlist`}
                        >
                          <HeartIcon filled={wishlisted} className={`w-4 h-4 ${wishlisted ? 'text-red-500' : ''}`} />
                        </button>

                        <Link
                          href={detailHref}
                          className="w-8 h-8 rounded-full bg-white text-[#1A241E] hover:text-[#DB9558] hover:bg-[#FCFBF8] flex items-center justify-center shadow-xs transition-all"
                          title="Lihat Detail Produk"
                          aria-label="Lihat Detail Produk"
                        >
                          <MaximizeIcon className="w-4 h-4" />
                        </Link>

                        <button
                          type="button"
                          disabled={
                            prod.defaultVariant.stock <= 0 ||
                            mutatingVariantIds.includes(prod.defaultVariant.id)
                          }
                          onClick={() =>
                            void addItem({
                              variantId: prod.defaultVariant.id,
                              quantity: 1,
                              includeAssembly: false,
                              productName: prod.name,
                            })
                          }
                          className="w-8 h-8 rounded-full bg-white text-[#1A241E] hover:text-[#DB9558] hover:bg-[#FCFBF8] flex items-center justify-center shadow-xs cursor-pointer transition-all disabled:opacity-45 disabled:cursor-not-allowed"
                          title="Tambah ke Keranjang"
                          aria-label="Tambah ke Keranjang"
                        >
                          <CartBagIcon className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    <div className="pt-3.5 pb-1 px-1 flex flex-col flex-1">
                      <div className="flex items-center justify-between mb-1.5">
                        <span className="text-xs text-[#6B7280] font-medium">
                          {prod.categoryName}
                        </span>
                        <div className="flex items-center gap-1">
                          <StarRatingIcon filled className="w-3.5 h-3.5 text-[#F59E0B]" />
                          <span className="text-xs font-bold text-[#1A241E]">
                            {prod.rating !== null && prod.reviewCount > 0
                              ? prod.rating.toFixed(1)
                              : 'Baru'}
                          </span>
                        </div>
                      </div>

                      <Link href={detailHref}>
                        <h4
                          className="font-bold text-sm sm:text-base text-[#1A241E] hover:text-[#DB9558] transition-colors truncate mb-2"
                          title={prod.name}
                        >
                          {prod.name}
                        </h4>
                      </Link>

                      <div className="flex items-baseline gap-2 mt-auto">
                        <span className="text-base sm:text-lg font-extrabold text-[#1A241E]">
                          {formatRupiah(priceIdr)}
                        </span>
                        {prod.originalPrice && prod.originalPrice > priceIdr && (
                          <span className="text-xs sm:text-sm text-[#9CA3AF] line-through font-normal">
                            {formatRupiah(prod.originalPrice)}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* 5. LATEST RELATED NEWS & BLOGS */}
        {otherPosts.length > 0 && (
          <div className="mt-16 sm:mt-24 pt-10 border-t border-[#F3F4F6]">
            <div className="text-center mb-10">
              <div className="flex items-center justify-center gap-2 text-xs font-bold text-[#DB9558] tracking-wider mb-2">
                <span className="w-6 h-0.5 bg-[#DB9558]" />
                <span className="text-[#DB9558]">Related News &amp; Blogs</span>
              </div>
              <h3 className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-[#1A241E] tracking-tight">
                Latest Related{' '}
                <span className="text-[#1A241E]">News &amp; Blogs</span>
              </h3>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8">
              {otherPosts.slice(0, 3).map((rPost) => (
                <Link
                  key={rPost.id}
                  href={`/blog/${rPost.slug}`}
                  className="group flex flex-col bg-white rounded-2xl overflow-hidden border border-[#F3F4F6] hover:shadow-md transition-all"
                >
                  <div className="relative aspect-[16/10] bg-[#F3F4F6] overflow-hidden">
                    <ImageWithSkeleton
                      src={rPost.coverImageUrl}
                      alt={rPost.title}
                      objectFit="cover"
                      sizes="(max-width: 768px) 100vw, 33vw"
                      className="group-hover:scale-105 transition-transform duration-500"
                    />
                    <span className="absolute bottom-3 left-3 bg-white/90 text-[#1A241E] font-bold text-xs px-3 py-1 rounded-md shadow-xs border border-[#F3F4F6] z-10">
                      {formatDate(rPost.publishedAt)}
                    </span>
                  </div>

                  <div className="p-5 flex flex-col flex-1">
                    <h4 className="font-extrabold text-base sm:text-lg text-[#1A241E] group-hover:text-[#DB9558] transition-colors mb-2 leading-snug">
                      {rPost.title}
                    </h4>
                    <p className="text-xs sm:text-sm text-[#6B7280] leading-relaxed mb-4 flex-1 line-clamp-2">
                      {rPost.excerpt}
                    </p>
                    <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#1A241E] underline underline-offset-4 group-hover:text-[#DB9558]">
                      <span>Read More</span>
                      <ArrowRightIcon className="w-3.5 h-3.5 text-[#DB9558] group-hover:translate-x-1 transition-transform" />
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

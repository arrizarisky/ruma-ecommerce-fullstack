'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  AlertInfoIcon,
  BookOpenIcon,
  CalendarIcon,
  CheckIcon,
  ClockTimerIcon,
  EditPenIcon,
  ExternalLinkIcon,
  EyeOffIcon,
  EyeQuickViewIcon,
  PackageBoxIcon,
  PlusIcon,
  SearchIcon,
  SpinnerIcon,
  TrashDeleteIcon,
} from '@/components/ui/RumaIcons';
import { ImageWithSkeleton } from '@/components/layout/ImageWithSkeleton';
import { formatDate } from '@/lib/formatters';
import type {
  AdminBlogPostDTO,
  AdminBlogProductOption,
} from '@/types/admin-blog';
import { BlogFormModal, type BlogModalState } from './BlogFormModal';

interface BlogManagerViewProps {
  initialPosts: AdminBlogPostDTO[];
  catalogProducts: AdminBlogProductOption[];
}

type BlogStatusFilter = 'all' | 'published' | 'draft';

export function BlogManagerView({
  initialPosts,
  catalogProducts,
}: BlogManagerViewProps) {
  const router = useRouter();
  const posts = initialPosts;

  const [statusFilter, setStatusFilter] = useState<BlogStatusFilter>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [modalState, setModalState] = useState<BlogModalState | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [busyMap, setBusyMap] = useState<Record<string, boolean>>({});
  const [toast, setToast] = useState<{
    message: string;
    variant: 'success' | 'error';
  } | null>(null);

  const productNameMap = useMemo(
    () => new Map(catalogProducts.map((p) => [p.id, p.name])),
    [catalogProducts]
  );

  const showToast = (
    message: string,
    variant: 'success' | 'error' = 'success'
  ) => {
    setToast({ message, variant });
    setTimeout(() => {
      setToast((prev) => (prev?.message === message ? null : prev));
    }, 3800);
  };

  const handleSuccessAndRefresh = (message: string) => {
    showToast(message, 'success');
    router.refresh();
  };

  const handleTogglePublish = async (post: AdminBlogPostDTO) => {
    const busyKey = `toggle-${post.id}`;
    if (busyMap[busyKey]) return;

    setBusyMap((prev) => ({ ...prev, [busyKey]: true }));
    try {
      const res = await fetch(
        `/api/admin/blog/${encodeURIComponent(post.id)}`,
        {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ is_published: !post.is_published }),
        }
      );
      const body = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        showToast(
          body.error ?? 'Gagal mengubah status publikasi artikel.',
          'error'
        );
        return;
      }

      handleSuccessAndRefresh(
        `Artikel "${post.title}" ${
          !post.is_published ? 'diterbitkan ke publik' : 'dipindahkan ke draf'
        }.`
      );
    } catch {
      showToast('Gagal menghubungi server.', 'error');
    } finally {
      setBusyMap((prev) => ({ ...prev, [busyKey]: false }));
    }
  };

  const handleDeletePost = async (post: AdminBlogPostDTO) => {
    const busyKey = `delete-${post.id}`;
    if (busyMap[busyKey]) return;

    setBusyMap((prev) => ({ ...prev, [busyKey]: true }));
    try {
      const res = await fetch(
        `/api/admin/blog/${encodeURIComponent(post.id)}`,
        {
          method: 'DELETE',
        }
      );
      const body = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        showToast(body.error ?? 'Gagal menghapus artikel blog.', 'error');
        return;
      }

      setConfirmDeleteId(null);
      handleSuccessAndRefresh(`Artikel "${post.title}" berhasil dihapus.`);
    } catch {
      showToast('Gagal menghubungi server.', 'error');
    } finally {
      setBusyMap((prev) => ({ ...prev, [busyKey]: false }));
    }
  };

  const totalPosts = posts.length;
  const publishedCount = posts.filter((p) => p.is_published).length;
  const draftCount = totalPosts - publishedCount;

  const filteredPosts = posts.filter((post) => {
    if (statusFilter === 'published' && !post.is_published) return false;
    if (statusFilter === 'draft' && post.is_published) return false;

    const q = searchQuery.trim().toLowerCase();
    if (q) {
      const hit =
        post.title.toLowerCase().includes(q) ||
        post.category.toLowerCase().includes(q) ||
        post.slug.toLowerCase().includes(q) ||
        post.author_name.toLowerCase().includes(q);
      if (!hit) return false;
    }

    return true;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#1A241E] tracking-tight">
            Manajemen Blog &amp; Jurnal RUMA
          </h1>
          <p className="text-xs sm:text-sm text-[#4B5563] mt-1">
            Kelola artikel editorial <code>public.blog_posts</code>, unggah
            sampul ke <code>product-media</code>, dan hubungkan artikel dengan
            produk katalog aktif.
          </p>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto">
          <Link
            href="/blog"
            target="_blank"
            className="px-4 py-2.5 rounded-full border border-[#E5E7EB] bg-white hover:bg-[#FCFBF8] text-[#1A241E] text-xs font-bold inline-flex items-center gap-1.5"
          >
            <ExternalLinkIcon className="w-3.5 h-3.5 text-[#DB9558]" />
            <span>Lihat Blog Publik</span>
          </Link>

          <button
            type="button"
            id="admin-create-blog-btn"
            onClick={() => setModalState({ mode: 'create' })}
            className="px-5 py-2.5 rounded-full bg-[#1A241E] hover:bg-[#1A241E]/90 text-white text-xs sm:text-sm font-bold inline-flex items-center gap-2 cursor-pointer shadow-2xs"
          >
            <PlusIcon className="w-4 h-4" />
            <span>Tulis Artikel Baru</span>
          </button>
        </div>
      </div>

      {toast && (
        <div
          role="status"
          className={`p-4 rounded-2xl border text-xs sm:text-sm font-semibold flex items-center gap-2.5 animate-in fade-in duration-200 ${
            toast.variant === 'error'
              ? 'bg-rose-50 border-rose-200 text-rose-800'
              : 'bg-[#ECFDF5] border-[#D1FAE5] text-[#047857]'
          }`}
        >
          {toast.variant === 'error' ? (
            <AlertInfoIcon className="w-4 h-4 text-rose-600 shrink-0" />
          ) : (
            <CheckIcon className="w-4 h-4 text-[#047857] shrink-0" />
          )}
          <span>{toast.message}</span>
        </div>
      )}

      {/* Summary Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
        <div className="p-4 sm:p-5 rounded-2xl bg-white border border-[#F3F4F6] shadow-2xs">
          <p className="text-xs text-[#6B7280] font-medium">Total Artikel</p>
          <p className="text-2xl font-extrabold text-[#1A241E] mt-1">
            {totalPosts}
          </p>
        </div>
        <div className="p-4 sm:p-5 rounded-2xl bg-white border border-[#F3F4F6] shadow-2xs">
          <p className="text-xs text-[#6B7280] font-medium">Sudah Terbit</p>
          <p className="text-2xl font-extrabold text-[#047857] mt-1">
            {publishedCount}
          </p>
        </div>
        <div className="p-4 sm:p-5 rounded-2xl bg-white border border-[#F3F4F6] shadow-2xs">
          <p className="text-xs text-[#6B7280] font-medium">Draf Tersimpan</p>
          <p className="text-2xl font-extrabold text-[#DB9558] mt-1">
            {draftCount}
          </p>
        </div>
      </div>

      {/* Filters & Search */}
      <div className="p-4 rounded-2xl bg-white border border-[#F3F4F6] shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {[
            { key: 'all', label: `Semua (${totalPosts})` },
            { key: 'published', label: `Terbit (${publishedCount})` },
            { key: 'draft', label: `Draf (${draftCount})` },
          ].map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setStatusFilter(tab.key as BlogStatusFilter)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                statusFilter === tab.key
                  ? 'bg-[#1A241E] text-white'
                  : 'bg-[#FAFAF7] text-[#4B5563] hover:bg-[#F3F4F6]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-80">
          <SearchIcon className="w-4 h-4 text-[#9CA3AF] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari judul, kategori, atau penulis..."
            className="w-full pl-9 pr-3.5 py-2 rounded-full border border-[#E5E7EB] bg-[#F9FAFB] text-xs text-[#1A241E] placeholder:text-[#9CA3AF] focus:outline-none focus:bg-white focus:border-[#1A241E]"
          />
        </div>
      </div>

      {/* Articles List */}
      {filteredPosts.length === 0 ? (
        <div className="py-16 px-6 text-center rounded-3xl border border-dashed border-[#E5E7EB] bg-white space-y-2">
          <BookOpenIcon className="w-10 h-10 text-[#D1D5DB] mx-auto" />
          <p className="text-sm font-bold text-[#1A241E]">
            Belum ada artikel yang cocok
          </p>
          <p className="text-xs text-[#6B7280]">
            Ubah filter pencarian atau mulai tulis artikel editorial RUMA baru.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredPosts.map((post) => {
            const isToggling = Boolean(busyMap[`toggle-${post.id}`]);
            const isDeleting = Boolean(busyMap[`delete-${post.id}`]);
            const isConfirmingDelete = confirmDeleteId === post.id;

            return (
              <article
                key={post.id}
                className="rounded-3xl bg-white border border-[#F3F4F6] shadow-xs overflow-hidden"
              >
                <div className="p-5 sm:p-6 grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
                  {/* Cover Thumbnail */}
                  <div className="lg:col-span-3">
                    <div className="relative aspect-16/10 rounded-2xl overflow-hidden bg-[#F3F4F6] border border-[#E5E7EB]">
                      <ImageWithSkeleton
                        src={post.cover_image_url}
                        alt={post.title}
                        objectFit="cover"
                        sizes="(max-width: 1024px) 100vw, 25vw"
                      />
                    </div>
                  </div>

                  {/* Info & Actions */}
                  <div className="lg:col-span-9 space-y-3 min-w-0">
                    <div className="flex flex-col xl:flex-row xl:items-start justify-between gap-3">
                      <div className="space-y-1.5 min-w-0">
                        <div className="flex flex-wrap items-center gap-2 text-[11px]">
                          <span className="px-2.5 py-0.5 rounded-full font-bold bg-[#FCF9EA] border border-[#FDE68A] text-[#92400E]">
                            {post.category}
                          </span>

                          <span className="px-2.5 py-0.5 rounded-full font-semibold bg-[#FAFAF7] border border-[#E5E7EB] text-[#4B5563] inline-flex items-center gap-1">
                            <ClockTimerIcon className="w-3 h-3 text-[#DB9558]" />
                            <span>{post.read_time_minutes} min baca</span>
                          </span>

                          <span className="px-2.5 py-0.5 rounded-full font-semibold bg-[#FAFAF7] border border-[#E5E7EB] text-[#4B5563] inline-flex items-center gap-1">
                            <PackageBoxIcon className="w-3 h-3 text-[#97A87A]" />
                            <span>
                              {post.related_product_ids.length} produk terkait
                            </span>
                          </span>

                          <span className="px-2.5 py-0.5 rounded-full font-medium bg-white border border-[#E5E7EB] text-[#6B7280] inline-flex items-center gap-1">
                            <CalendarIcon className="w-3 h-3 text-[#9CA3AF]" />
                            <span>{formatDate(post.published_at)}</span>
                          </span>
                        </div>

                        <h2 className="text-base sm:text-lg font-extrabold text-[#1A241E] leading-snug">
                          {post.title}
                        </h2>

                        <p className="text-xs text-[#6B7280] font-mono truncate">
                          /blog/{post.slug} • Penulis: {post.author_name}
                        </p>

                        <p className="text-xs text-[#4B5563] line-clamp-2 leading-relaxed">
                          {post.excerpt}
                        </p>
                      </div>

                      {/* Actions */}
                      <div className="flex flex-wrap items-center gap-2 shrink-0">
                        <button
                          type="button"
                          disabled={isToggling}
                          onClick={() => void handleTogglePublish(post)}
                          className={`px-3.5 py-1.5 rounded-full text-xs font-bold border inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                            post.is_published
                              ? 'bg-[#ECFDF5] border-[#D1FAE5] text-[#047857]'
                              : 'bg-[#FCF9EA] border-[#FDE68A] text-[#92400E]'
                          }`}
                        >
                          {isToggling ? (
                            <SpinnerIcon className="w-3 h-3 animate-spin" />
                          ) : post.is_published ? (
                            <EyeQuickViewIcon className="w-3 h-3" />
                          ) : (
                            <EyeOffIcon className="w-3 h-3" />
                          )}
                          <span>{post.is_published ? 'Terbit' : 'Draf'}</span>
                        </button>

                        {post.is_published && (
                          <Link
                            href={`/blog/${encodeURIComponent(post.slug)}`}
                            target="_blank"
                            aria-label={`Buka artikel ${post.title}`}
                            className="p-2 rounded-full border border-[#E5E7EB] bg-white hover:bg-[#FAFAF7] text-[#4B5563]"
                          >
                            <ExternalLinkIcon className="w-3.5 h-3.5" />
                          </Link>
                        )}

                        <button
                          type="button"
                          onClick={() => setModalState({ mode: 'edit', post })}
                          className="px-3.5 py-1.5 rounded-full border border-[#E5E7EB] bg-white hover:bg-[#FAFAF7] text-xs font-bold text-[#1A241E] inline-flex items-center gap-1.5 cursor-pointer"
                        >
                          <EditPenIcon className="w-3.5 h-3.5 text-[#DB9558]" />
                          <span>Edit</span>
                        </button>

                        {!isConfirmingDelete ? (
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(post.id)}
                            className="px-3 py-1.5 rounded-full border border-rose-200 bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
                          >
                            <TrashDeleteIcon className="w-3.5 h-3.5" />
                            <span>Hapus</span>
                          </button>
                        ) : (
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              disabled={isDeleting}
                              onClick={() => void handleDeletePost(post)}
                              className="px-3 py-1.5 rounded-full bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold inline-flex items-center gap-1 cursor-pointer disabled:opacity-50"
                            >
                              {isDeleting && (
                                <SpinnerIcon className="w-3 h-3 animate-spin" />
                              )}
                              <span>Konfirmasi</span>
                            </button>
                            <button
                              type="button"
                              disabled={isDeleting}
                              onClick={() => setConfirmDeleteId(null)}
                              className="px-2.5 py-1.5 rounded-full border border-[#E5E7EB] bg-white text-xs font-semibold text-[#4B5563] cursor-pointer"
                            >
                              Batal
                            </button>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Related Products Summary */}
                    {post.related_product_ids.length > 0 && (
                      <div className="pt-2.5 border-t border-[#F3F4F6] flex flex-wrap gap-1.5">
                        {post.related_product_ids.map((prodId) => (
                          <span
                            key={prodId}
                            className="px-2.5 py-0.5 rounded-full bg-[#FAFAF7] border border-[#E5E7EB] text-[11px] font-medium text-[#4B5563]"
                          >
                            {productNameMap.get(prodId) ?? 'Produk Terkait'}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      <BlogFormModal
        key={
          modalState
            ? modalState.mode === 'edit'
              ? `edit-${modalState.post.id}-${modalState.post.published_at}-${modalState.post.title}`
              : 'create-blog'
            : 'closed-blog-modal'
        }
        modalState={modalState}
        catalogProducts={catalogProducts}
        onClose={() => setModalState(null)}
        onSuccess={handleSuccessAndRefresh}
      />
    </div>
  );
}

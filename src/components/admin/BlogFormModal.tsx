'use client';

import { useMemo, useRef, useState } from 'react';
import Image from 'next/image';
import {
  AlertInfoIcon,
  CheckIcon,
  CloseIcon,
  ImageIcon,
  PackageBoxIcon,
  RefreshIcon,
  SearchIcon,
  SpinnerIcon,
  UploadIcon,
} from '@/components/ui/RumaIcons';
import { formatRupiah } from '@/lib/formatters';
import { isNextConfiguredImageSrc } from '@/lib/image-src';
import { BLOG_CATEGORY_SUGGESTIONS } from '@/lib/validators/admin-blog';
import type {
  AdminBlogPostDTO,
  AdminBlogProductOption,
} from '@/types/admin-blog';

export type BlogModalState =
  | { mode: 'create' }
  | { mode: 'edit'; post: AdminBlogPostDTO };

interface BlogFormModalProps {
  modalState: BlogModalState | null;
  catalogProducts: AdminBlogProductOption[];
  onClose: () => void;
  onSuccess: (message: string) => void;
}

const DEFAULT_COVER_IMAGE =
  'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=1600&q=85';

function slugifyTitleClient(input: string): string {
  return input
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 100);
}

export function BlogFormModal({
  modalState,
  catalogProducts,
  onClose,
  onSuccess,
}: BlogFormModalProps) {
  const existingPost = modalState?.mode === 'edit' ? modalState.post : null;

  const [title, setTitle] = useState<string>(existingPost?.title ?? '');
  const [slug, setSlug] = useState<string>(existingPost?.slug ?? '');
  const [slugTouched, setSlugTouched] = useState<boolean>(
    Boolean(existingPost)
  );
  const [category, setCategory] = useState<string>(
    existingPost?.category ?? 'Tips Ruang Kompak'
  );
  const [authorName, setAuthorName] = useState<string>(
    existingPost?.author_name ?? 'Tim Editorial RUMA'
  );
  const [readTimeMinutes, setReadTimeMinutes] = useState<string>(
    String(existingPost?.read_time_minutes ?? 5)
  );
  const [coverImageUrl, setCoverImageUrl] = useState<string>(
    existingPost?.cover_image_url ?? DEFAULT_COVER_IMAGE
  );
  const [excerpt, setExcerpt] = useState<string>(existingPost?.excerpt ?? '');
  const [content, setContent] = useState<string>(
    existingPost?.content_markdown ?? ''
  );
  const [relatedProductIds, setRelatedProductIds] = useState<string[]>(
    existingPost?.related_product_ids ?? []
  );
  const [isPublished, setIsPublished] = useState<boolean>(
    existingPost?.is_published ?? true
  );

  const [productSearch, setProductSearch] = useState<string>('');
  const [imageLoadError, setImageLoadError] = useState<string | null>(null);
  const [isUploadingImage, setIsUploadingImage] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const filteredProducts = useMemo(() => {
    const q = productSearch.trim().toLowerCase();
    if (!q) return catalogProducts;
    return catalogProducts.filter(
      (prod) =>
        prod.name.toLowerCase().includes(q) ||
        prod.category_name.toLowerCase().includes(q) ||
        prod.slug.toLowerCase().includes(q)
    );
  }, [catalogProducts, productSearch]);

  if (!modalState) return null;

  const handleTitleChange = (value: string) => {
    setTitle(value);
    if (modalState.mode === 'create' && !slugTouched) {
      setSlug(slugifyTitleClient(value));
    }
  };

  const handleUploadCover = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setErrorMessage(null);
    if (
      !['image/jpeg', 'image/png', 'image/webp'].includes(
        file.type.toLowerCase()
      )
    ) {
      setErrorMessage('Gambar sampul wajib berformat JPEG, PNG, atau WebP.');
      return;
    }
    if (file.size <= 0 || file.size > 5 * 1024 * 1024) {
      setErrorMessage('Ukuran gambar sampul maksimal 5 MB.');
      return;
    }

    setIsUploadingImage(true);
    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('folder', 'blog');

      const res = await fetch('/api/admin/blog', {
        method: 'POST',
        body: formData,
      });
      const body = (await res.json().catch(() => ({}))) as {
        data?: { publicUrl: string };
        error?: string;
      };
      if (!res.ok || !body.data?.publicUrl) {
        setErrorMessage(
          body.error ?? 'Gagal mengunggah gambar sampul ke penyimpanan.'
        );
        return;
      }

      setImageLoadError(null);
      setCoverImageUrl(body.data.publicUrl);
    } catch {
      setErrorMessage('Gagal menghubungi server untuk unggah gambar sampul.');
    } finally {
      setIsUploadingImage(false);
    }
  };

  const toggleRelatedProduct = (productId: string) => {
    setErrorMessage(null);
    setRelatedProductIds((prev) => {
      if (prev.includes(productId)) {
        return prev.filter((id) => id !== productId);
      }
      if (prev.length >= 12) {
        setErrorMessage('Maksimal 12 produk terkait per artikel.');
        return prev;
      }
      return [...prev, productId];
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting || isUploadingImage) return;

    const parsedReadTime = Number(readTimeMinutes);
    if (
      !Number.isInteger(parsedReadTime) ||
      parsedReadTime < 1 ||
      parsedReadTime > 120
    ) {
      setErrorMessage('Estimasi waktu baca harus bilangan bulat 1–120 menit.');
      return;
    }

    const normalizedSlug = slug.trim().toLowerCase();
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(normalizedSlug)) {
      setErrorMessage(
        'Slug URL hanya boleh berisi huruf kecil, angka, dan tanda hubung (-).'
      );
      return;
    }

    setIsSubmitting(true);
    setErrorMessage(null);

    try {
      const payload = {
        title: title.trim(),
        slug: normalizedSlug,
        category: category.trim(),
        excerpt: excerpt.trim(),
        content: content.trim(),
        cover_image_url: coverImageUrl.trim(),
        author_name: authorName.trim() || 'Tim Editorial RUMA',
        read_time_minutes: parsedReadTime,
        related_product_ids: relatedProductIds,
        is_published: isPublished,
      };

      const isEdit = modalState.mode === 'edit';
      const endpoint = isEdit
        ? `/api/admin/blog/${encodeURIComponent(modalState.post.id)}`
        : '/api/admin/blog';

      const res = await fetch(endpoint, {
        method: isEdit ? 'PATCH' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const body = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        setErrorMessage(body.error ?? 'Gagal menyimpan artikel blog.');
        return;
      }

      onSuccess(
        isEdit
          ? `Artikel "${title.trim()}" berhasil diperbarui.`
          : `Artikel "${title.trim()}" berhasil dibuat (${
              isPublished ? 'Terbit' : 'Draf'
            }).`
      );
      onClose();
    } catch {
      setErrorMessage('Gagal menghubungi server. Coba beberapa saat lagi.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const trimmedCover = coverImageUrl.trim();
  const hasValidPreview =
    trimmedCover.startsWith('/images/') || trimmedCover.startsWith('https://');
  const previewSrc = hasValidPreview ? trimmedCover : DEFAULT_COVER_IMAGE;
  const canOptimize = isNextConfiguredImageSrc(previewSrc);
  const selectedProductSet = new Set(relatedProductIds);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/65 backdrop-blur-xs animate-in fade-in duration-200"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={
        modalState.mode === 'edit'
          ? `Edit Artikel: ${modalState.post.title}`
          : 'Tambah Artikel Blog Baru'
      }
    >
      <div
        className="bg-white w-full max-w-5xl rounded-3xl overflow-hidden shadow-2xl border border-[#F3F4F6] max-h-[94vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="bg-[#1A241E] text-white px-5 py-4 sm:px-7 flex items-center justify-between gap-4 shrink-0">
          <div className="min-w-0">
            <h2 className="font-bold text-base sm:text-lg truncate">
              {modalState.mode === 'edit'
                ? `Edit Artikel: ${modalState.post.title}`
                : 'Tulis Artikel Blog & Jurnal Baru'}
            </h2>
            <p className="text-[11px] text-white/75 truncate">
              Simpan sebagai draf atau terbitkan langsung ke halaman Beranda,{' '}
              <code>/blog</code>, dan <code>/blog/[slug]</code>.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup modal artikel blog"
            className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center cursor-pointer shrink-0"
          >
            <CloseIcon className="w-4 h-4" />
          </button>
        </div>

        <form
          onSubmit={(e) => void handleSubmit(e)}
          className="flex-1 overflow-y-auto p-5 sm:p-7 space-y-6 text-xs sm:text-sm"
        >
          {errorMessage && (
            <div
              role="alert"
              className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold flex items-start gap-2"
            >
              <AlertInfoIcon className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{errorMessage}</span>
            </div>
          )}

          {/* Core Identity Fields */}
          <div className="p-4 sm:p-5 rounded-2xl bg-[#FAFAF7] border border-[#F3F4F6] space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label
                  htmlFor="blog-form-title"
                  className="block font-bold text-[#1A241E] text-xs"
                >
                  Judul Artikel *
                </label>
                <input
                  id="blog-form-title"
                  type="text"
                  required
                  minLength={3}
                  maxLength={180}
                  value={title}
                  onChange={(e) => handleTitleChange(e.target.value)}
                  placeholder="Contoh: 7 Trik Menata Kamar Kos 3x3 m Agar Terasa Lega"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5E7EB] bg-white text-[#1A241E] text-xs sm:text-sm focus:outline-none focus:border-[#1A241E]"
                />
              </div>

              <div className="space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <label
                    htmlFor="blog-form-slug"
                    className="block font-bold text-[#1A241E] text-xs"
                  >
                    Slug URL *
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      setSlugTouched(false);
                      setSlug(slugifyTitleClient(title));
                    }}
                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#DB9558] hover:text-[#1A241E] cursor-pointer"
                  >
                    <RefreshIcon className="w-3 h-3" />
                    <span>Auto dari Judul</span>
                  </button>
                </div>
                <input
                  id="blog-form-slug"
                  type="text"
                  required
                  minLength={2}
                  maxLength={120}
                  value={slug}
                  onChange={(e) => {
                    setSlugTouched(true);
                    setSlug(e.target.value.toLowerCase());
                  }}
                  placeholder="7-trik-menata-kamar-kos-3x3"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5E7EB] bg-white text-[#1A241E] font-mono text-xs focus:outline-none focus:border-[#1A241E]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
              <div className="md:col-span-5 space-y-1.5">
                <label
                  htmlFor="blog-form-category"
                  className="block font-bold text-[#1A241E] text-xs"
                >
                  Kategori *
                </label>
                <input
                  id="blog-form-category"
                  type="text"
                  required
                  minLength={2}
                  maxLength={60}
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  placeholder="Tips Ruang Kompak"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5E7EB] bg-white text-[#1A241E] text-xs sm:text-sm focus:outline-none focus:border-[#1A241E]"
                />
                <div className="flex flex-wrap gap-1.5 pt-0.5">
                  {BLOG_CATEGORY_SUGGESTIONS.slice(0, 4).map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => setCategory(preset)}
                      className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold border transition-colors cursor-pointer ${
                        category.trim().toLowerCase() === preset.toLowerCase()
                          ? 'bg-[#1A241E] text-white border-[#1A241E]'
                          : 'bg-white text-[#4B5563] border-[#E5E7EB] hover:bg-[#FCF9EA]'
                      }`}
                    >
                      {preset}
                    </button>
                  ))}
                </div>
              </div>

              <div className="md:col-span-4 space-y-1">
                <label
                  htmlFor="blog-form-author"
                  className="block font-bold text-[#1A241E] text-xs"
                >
                  Nama Penulis *
                </label>
                <input
                  id="blog-form-author"
                  type="text"
                  required
                  minLength={2}
                  maxLength={80}
                  value={authorName}
                  onChange={(e) => setAuthorName(e.target.value)}
                  placeholder="Tim Editorial RUMA"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5E7EB] bg-white text-[#1A241E] text-xs sm:text-sm focus:outline-none focus:border-[#1A241E]"
                />
              </div>

              <div className="md:col-span-3 space-y-1">
                <label
                  htmlFor="blog-form-readtime"
                  className="block font-bold text-[#1A241E] text-xs"
                >
                  Waktu Baca (Menit) *
                </label>
                <input
                  id="blog-form-readtime"
                  type="number"
                  required
                  min={1}
                  max={120}
                  value={readTimeMinutes}
                  onChange={(e) => setReadTimeMinutes(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5E7EB] bg-white text-[#1A241E] font-bold text-xs sm:text-sm focus:outline-none focus:border-[#1A241E]"
                />
              </div>
            </div>
          </div>

          {/* Cover Image Upload & Preview */}
          <div className="p-4 sm:p-5 rounded-2xl bg-[#FAFAF7] border border-[#F3F4F6] space-y-3">
            <label
              htmlFor="blog-form-cover"
              className="block font-bold text-[#1A241E] text-xs"
            >
              Gambar Sampul Artikel (Unggah ke <code>product-media/blog/</code>{' '}
              atau Tempel URL HTTPS) *
            </label>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
              <div className="md:col-span-4">
                <div className="relative aspect-16/10 rounded-2xl overflow-hidden border border-[#E5E7EB] bg-[#F3F4F6]">
                  {imageLoadError === previewSrc ? (
                    <div className="absolute inset-0 flex flex-col items-center justify-center text-[#6B7280] gap-1.5 p-3 text-center">
                      <ImageIcon className="w-7 h-7 text-[#9CA3AF]" />
                      <span className="text-[11px] font-medium">
                        Pratinjau tidak dapat dimuat
                      </span>
                    </div>
                  ) : (
                    <Image
                      src={previewSrc}
                      alt={title || 'Pratinjau gambar sampul blog'}
                      fill
                      unoptimized={!canOptimize}
                      sizes="(max-width: 768px) 100vw, 320px"
                      onError={() => setImageLoadError(previewSrc)}
                      className="object-cover"
                    />
                  )}
                </div>
              </div>

              <div className="md:col-span-8 space-y-2.5">
                <div className="flex flex-col sm:flex-row gap-2">
                  <input
                    id="blog-form-cover"
                    type="text"
                    required
                    value={coverImageUrl}
                    onChange={(e) => {
                      setImageLoadError(null);
                      setCoverImageUrl(e.target.value);
                    }}
                    placeholder="https://..."
                    className="flex-1 px-3.5 py-2.5 rounded-xl border border-[#E5E7EB] bg-white text-[#1A241E] font-mono text-[11px] focus:outline-none focus:border-[#1A241E]"
                  />
                  <button
                    type="button"
                    disabled={isUploadingImage}
                    onClick={() => fileInputRef.current?.click()}
                    className="px-4 py-2.5 rounded-xl border border-[#E5E7EB] bg-white hover:bg-[#FCF9EA] text-xs font-bold text-[#1A241E] inline-flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50 shrink-0"
                  >
                    {isUploadingImage ? (
                      <SpinnerIcon className="w-3.5 h-3.5 animate-spin text-[#DB9558]" />
                    ) : (
                      <UploadIcon className="w-3.5 h-3.5 text-[#DB9558]" />
                    )}
                    <span>
                      {isUploadingImage ? 'Mengunggah...' : 'Unggah Sampul'}
                    </span>
                  </button>
                </div>
                <p className="text-[11px] text-[#6B7280]">
                  Format JPEG, PNG, atau WebP maksimal 5 MB. Rasio 16:10 atau
                  16:9 direkomendasikan agar tampilan kartu dan hero detail
                  proporsional.
                </p>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={(e) => void handleUploadCover(e)}
                  className="hidden"
                />
              </div>
            </div>
          </div>

          {/* Excerpt & Content */}
          <div className="space-y-4">
            <div className="space-y-1">
              <div className="flex items-center justify-between gap-2">
                <label
                  htmlFor="blog-form-excerpt"
                  className="block font-bold text-[#1A241E] text-xs"
                >
                  Ringkasan (Excerpt) *
                </label>
                <span className="text-[11px] text-[#6B7280]">
                  {excerpt.length}/500
                </span>
              </div>
              <textarea
                id="blog-form-excerpt"
                required
                minLength={5}
                maxLength={500}
                rows={2}
                value={excerpt}
                onChange={(e) => setExcerpt(e.target.value)}
                placeholder="Ringkasan singkat yang tampil pada kartu artikel di Beranda dan halaman /blog..."
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5E7EB] bg-[#FAFAF7] focus:bg-white text-[#1A241E] text-xs sm:text-sm resize-none focus:outline-none focus:border-[#1A241E]"
              />
            </div>

            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label
                  htmlFor="blog-form-content"
                  className="block font-bold text-[#1A241E] text-xs"
                >
                  Isi Artikel (Markdown Ringkas) *
                </label>
                <span className="text-[11px] text-[#6B7280]">
                  Gunakan <code>## Subjudul</code>, <code>- Poin</code>,{' '}
                  <code>**tebal**</code>, dan baris kosong antar paragraf
                </span>
              </div>
              <textarea
                id="blog-form-content"
                required
                minLength={10}
                maxLength={50000}
                rows={10}
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder={
                  'Paragraf pembuka artikel...\n\n## Subjudul Pertama\nJelaskan tips penataan ruang di sini.\n\n- Poin penting pertama\n- Poin penting kedua'
                }
                className="w-full px-4 py-3 rounded-2xl border border-[#E5E7EB] bg-[#FAFAF7] focus:bg-white text-[#1A241E] text-xs sm:text-sm leading-relaxed font-sans focus:outline-none focus:border-[#1A241E]"
              />
            </div>
          </div>

          {/* Related Products Multi-Select Checklist */}
          <div className="p-4 sm:p-5 rounded-2xl bg-[#FAFAF7] border border-[#F3F4F6] space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 className="font-bold text-[#1A241E] text-xs sm:text-sm flex items-center gap-1.5">
                  <PackageBoxIcon className="w-4 h-4 text-[#DB9558]" />
                  <span>
                    Produk Terkait ({relatedProductIds.length}/12 dipilih)
                  </span>
                </h3>
                <p className="text-[11px] text-[#6B7280] mt-0.5">
                  Produk yang dicentang tampil di bagian &ldquo;Katalog
                  Furniture Terkait&rdquo; pada halaman baca artikel.
                </p>
              </div>

              <div className="relative w-full sm:w-64">
                <SearchIcon className="w-3.5 h-3.5 text-[#9CA3AF] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="search"
                  value={productSearch}
                  onChange={(e) => setProductSearch(e.target.value)}
                  placeholder="Cari produk katalog..."
                  className="w-full pl-8 pr-3 py-1.5 rounded-full border border-[#E5E7EB] bg-white text-xs text-[#1A241E] focus:outline-none focus:border-[#1A241E]"
                />
              </div>
            </div>

            {catalogProducts.length === 0 ? (
              <p className="text-xs text-[#6B7280] py-3">
                Belum ada produk aktif di katalog.
              </p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-h-56 overflow-y-auto pr-1">
                {filteredProducts.map((prod) => {
                  const isChecked = selectedProductSet.has(prod.id);
                  const canOptimizeThumb = isNextConfiguredImageSrc(
                    prod.thumbnail_url
                  );
                  return (
                    <label
                      key={prod.id}
                      className={`flex items-center gap-3 p-2.5 rounded-xl border transition-colors cursor-pointer ${
                        isChecked
                          ? 'bg-[#FCF9EA] border-[#DB9558] shadow-2xs'
                          : 'bg-white border-[#E5E7EB] hover:bg-white/80'
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={isChecked}
                        onChange={() => toggleRelatedProduct(prod.id)}
                        className="sr-only"
                      />
                      <span
                        aria-hidden="true"
                        className={`w-4 h-4 rounded-md border flex items-center justify-center shrink-0 ${
                          isChecked
                            ? 'bg-[#1A241E] border-[#1A241E] text-white'
                            : 'bg-white border-[#D1D5DB]'
                        }`}
                      >
                        {isChecked && <CheckIcon className="w-3 h-3" />}
                      </span>
                      <div className="relative w-10 h-10 rounded-lg overflow-hidden bg-[#F3F4F6] border border-[#E5E7EB] shrink-0">
                        <Image
                          src={prod.thumbnail_url}
                          alt={prod.name}
                          fill
                          unoptimized={!canOptimizeThumb}
                          sizes="40px"
                          className="object-cover"
                        />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-bold text-[#1A241E] truncate">
                          {prod.name}
                        </p>
                        <p className="text-[11px] text-[#6B7280] truncate">
                          {prod.category_name} • {formatRupiah(prod.base_price)}
                        </p>
                      </div>
                    </label>
                  );
                })}
              </div>
            )}
          </div>

          {/* Publish Switch & Footer Actions */}
          <div className="pt-4 border-t border-[#F3F4F6] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <button
                type="button"
                role="switch"
                id="blog-form-publish-switch"
                aria-checked={isPublished}
                onClick={() => setIsPublished((prev) => !prev)}
                className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors ${
                  isPublished ? 'bg-[#97A87A]' : 'bg-[#D1D5DB]'
                }`}
              >
                <span
                  aria-hidden="true"
                  className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-sm transition-transform ${
                    isPublished ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
              <div>
                <span className="block text-xs font-bold text-[#1A241E]">
                  Terbitkan Sekarang (Publik)
                </span>
                <span className="block text-[11px] text-[#6B7280]">
                  {isPublished
                    ? 'Artikel langsung tampil di Beranda dan halaman /blog.'
                    : 'Simpan sebagai Draf (tersembunyi dari pengunjung toko).'}
                </span>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={onClose}
                disabled={isSubmitting}
                className="px-5 py-2.5 rounded-full border border-[#E5E7EB] hover:bg-[#FAFAF7] text-[#4B5563] font-semibold text-xs cursor-pointer"
              >
                Batal
              </button>
              <button
                type="submit"
                id="blog-form-submit-btn"
                disabled={isSubmitting || isUploadingImage}
                className="px-6 py-2.5 rounded-full bg-[#1A241E] hover:bg-[#1A241E]/90 text-white font-bold text-xs inline-flex items-center gap-2 cursor-pointer disabled:opacity-50"
              >
                {isSubmitting && <SpinnerIcon className="w-4 h-4 animate-spin" />}
                <span>
                  {isSubmitting
                    ? 'Menyimpan...'
                    : modalState.mode === 'edit'
                      ? 'Simpan Perubahan'
                      : isPublished
                        ? 'Terbitkan Artikel'
                        : 'Simpan Draf'}
                </span>
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}

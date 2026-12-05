import 'server-only';
import { randomUUID } from 'node:crypto';
import type { SupabaseClient } from '@supabase/supabase-js';
import type { Database } from '@/types/database';

export const STORAGE_BUCKETS = {
  reviewMedia: 'review-media',
  productMedia: 'product-media',
  warrantyEvidence: 'warranty-evidence',
} as const;

export const MAX_IMAGE_FILE_BYTES = 5 * 1024 * 1024; // 5 MB
export const MAX_REVIEW_PHOTO_COUNT = 3;
export const MAX_WARRANTY_VIDEO_BYTES = 30 * 1024 * 1024; // 30 MB
export const WARRANTY_SIGNED_URL_TTL_SECONDS = 300; // 5 minutes

export type AllowedImageMime = 'image/jpeg' | 'image/png' | 'image/webp';
export type AllowedVideoMime = 'video/mp4' | 'video/webm';

const ALLOWED_IMAGE_MIMES = new Set<AllowedImageMime>([
  'image/jpeg',
  'image/png',
  'image/webp',
]);

const ALLOWED_VIDEO_MIMES = new Set<AllowedVideoMime>([
  'video/mp4',
  'video/webm',
]);

const IMAGE_EXTENSION_BY_MIME: Record<AllowedImageMime, 'jpg' | 'png' | 'webp'> =
  {
    'image/jpeg': 'jpg',
    'image/png': 'png',
    'image/webp': 'webp',
  };

const VIDEO_EXTENSION_BY_MIME: Record<AllowedVideoMime, 'mp4' | 'webm'> = {
  'video/mp4': 'mp4',
  'video/webm': 'webm',
};

const ALLOWED_MP4_MAJOR_BRANDS = new Set([
  'isom',
  'iso2',
  'iso3',
  'iso4',
  'iso5',
  'iso6',
  'mp41',
  'mp42',
  'avc1',
  'M4V ',
  'M4VH',
  'M4VP',
  'dash',
  'mmp4',
  'MSNV',
  'f4v ',
]);

const SAFE_WARRANTY_OBJECT_PATH_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(mp4|webm)$/i;

function readAscii(bytes: Uint8Array, start: number, end: number): string {
  if (bytes.length < end || start < 0 || start >= end) return '';
  let out = '';
  for (let i = start; i < end; i += 1) {
    out += String.fromCharCode(bytes[i]);
  }
  return out;
}

export function normalizeDeclaredMime(rawType: string | null | undefined): string {
  if (!rawType) return '';
  return rawType.split(';')[0]?.trim().toLowerCase() ?? '';
}

export function detectImageMimeFromMagicBytes(
  bytes: Uint8Array
): AllowedImageMime | null {
  // JPEG: FF D8 FF
  if (
    bytes.length >= 3 &&
    bytes[0] === 0xff &&
    bytes[1] === 0xd8 &&
    bytes[2] === 0xff
  ) {
    return 'image/jpeg';
  }

  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    bytes.length >= 8 &&
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4e &&
    bytes[3] === 0x47 &&
    bytes[4] === 0x0d &&
    bytes[5] === 0x0a &&
    bytes[6] === 0x1a &&
    bytes[7] === 0x0a
  ) {
    return 'image/png';
  }

  // WebP: RIFF....WEBP
  if (
    bytes.length >= 12 &&
    readAscii(bytes, 0, 4) === 'RIFF' &&
    readAscii(bytes, 8, 12) === 'WEBP'
  ) {
    return 'image/webp';
  }

  return null;
}

export function detectVideoMimeFromMagicBytes(
  bytes: Uint8Array
): AllowedVideoMime | null {
  // MP4: ISO BMFF `ftyp` box with explicit MP4 major brand (rejects AVIF/HEIC/MOV)
  if (bytes.length >= 12 && readAscii(bytes, 4, 8) === 'ftyp') {
    const majorBrand = readAscii(bytes, 8, 12);
    if (ALLOWED_MP4_MAJOR_BRANDS.has(majorBrand)) {
      return 'video/mp4';
    }
    return null;
  }

  // WebM: EBML header 1A 45 DF A3 containing DocType 'webm' (rejects 'matroska')
  if (
    bytes.length >= 16 &&
    bytes[0] === 0x1a &&
    bytes[1] === 0x45 &&
    bytes[2] === 0xdf &&
    bytes[3] === 0xa3
  ) {
    const headerSlice = bytes.subarray(0, Math.min(bytes.length, 64));
    const headerAscii = Array.from(headerSlice, (b) =>
      b >= 0x20 && b <= 0x7e ? String.fromCharCode(b).toLowerCase() : ' '
    ).join('');

    if (headerAscii.includes('matroska')) {
      return null;
    }

    // Look for EBML DocType ID (0x42 0x82) followed closely by 'webm'
    for (let i = 4; i < headerSlice.length - 5; i += 1) {
      if (headerSlice[i] === 0x42 && headerSlice[i + 1] === 0x82) {
        const docTypeCandidate = readAscii(
          headerSlice,
          i + 3,
          Math.min(headerSlice.length, i + 12)
        ).toLowerCase();
        if (docTypeCandidate.includes('webm')) {
          return 'video/webm';
        }
      }
    }

    if (headerAscii.includes('webm')) {
      return 'video/webm';
    }
  }

  return null;
}

export type ValidatedBinaryFile<M extends string> =
  | { ok: true; mime: M; ext: string; buffer: Buffer }
  | { ok: false; error: string };

export function validateImageBuffer(
  bytes: Uint8Array,
  declaredMimeRaw: string
): ValidatedBinaryFile<AllowedImageMime> {
  if (bytes.byteLength === 0) {
    return { ok: false, error: 'File gambar kosong.' };
  }
  if (bytes.byteLength > MAX_IMAGE_FILE_BYTES) {
    return {
      ok: false,
      error: 'Ukuran file gambar maksimal 5 MB.',
    };
  }

  const declaredMime = normalizeDeclaredMime(declaredMimeRaw);
  if (!ALLOWED_IMAGE_MIMES.has(declaredMime as AllowedImageMime)) {
    return {
      ok: false,
      error: 'Format gambar harus JPEG, PNG, atau WebP.',
    };
  }

  const detectedMime = detectImageMimeFromMagicBytes(bytes);
  if (!detectedMime || detectedMime !== declaredMime) {
    return {
      ok: false,
      error:
        'Header biner gambar tidak valid atau tidak cocok dengan tipe MIME (potensi spoofing ditolak).',
    };
  }

  return {
    ok: true,
    mime: detectedMime,
    ext: IMAGE_EXTENSION_BY_MIME[detectedMime],
    buffer: Buffer.from(bytes),
  };
}

export function validateVideoBuffer(
  bytes: Uint8Array,
  declaredMimeRaw: string
): ValidatedBinaryFile<AllowedVideoMime> {
  if (bytes.byteLength === 0) {
    return { ok: false, error: 'File video bukti kosong.' };
  }
  if (bytes.byteLength > MAX_WARRANTY_VIDEO_BYTES) {
    return {
      ok: false,
      error: 'Ukuran video bukti garansi maksimal 30 MB.',
    };
  }

  const declaredMime = normalizeDeclaredMime(declaredMimeRaw);
  if (!ALLOWED_VIDEO_MIMES.has(declaredMime as AllowedVideoMime)) {
    return {
      ok: false,
      error: 'Format video bukti harus MP4 atau WebM.',
    };
  }

  const detectedMime = detectVideoMimeFromMagicBytes(bytes);
  if (!detectedMime || detectedMime !== declaredMime) {
    return {
      ok: false,
      error:
        'Header biner video tidak valid atau tidak cocok dengan format MP4/WebM (potensi spoofing ditolak).',
    };
  }

  return {
    ok: true,
    mime: detectedMime,
    ext: VIDEO_EXTENSION_BY_MIME[detectedMime],
    buffer: Buffer.from(bytes),
  };
}

async function readAndValidateImageFile(
  file: File
): Promise<ValidatedBinaryFile<AllowedImageMime>> {
  if (file.size <= 0) {
    return { ok: false, error: 'File gambar kosong.' };
  }
  if (file.size > MAX_IMAGE_FILE_BYTES) {
    return { ok: false, error: 'Ukuran setiap gambar maksimal 5 MB.' };
  }
  const declaredMime = normalizeDeclaredMime(file.type);
  if (!ALLOWED_IMAGE_MIMES.has(declaredMime as AllowedImageMime)) {
    return { ok: false, error: 'Format gambar harus JPEG, PNG, atau WebP.' };
  }
  const arrayBuffer = await file.arrayBuffer();
  return validateImageBuffer(new Uint8Array(arrayBuffer), declaredMime);
}

async function readAndValidateVideoFile(
  file: File
): Promise<ValidatedBinaryFile<AllowedVideoMime>> {
  if (file.size <= 0) {
    return { ok: false, error: 'File video bukti kosong.' };
  }
  if (file.size > MAX_WARRANTY_VIDEO_BYTES) {
    return {
      ok: false,
      error: 'Ukuran video bukti garansi maksimal 30 MB.',
    };
  }
  const declaredMime = normalizeDeclaredMime(file.type);
  if (!ALLOWED_VIDEO_MIMES.has(declaredMime as AllowedVideoMime)) {
    return { ok: false, error: 'Format video bukti harus MP4 atau WebM.' };
  }
  const arrayBuffer = await file.arrayBuffer();
  return validateVideoBuffer(new Uint8Array(arrayBuffer), declaredMime);
}

export async function removeStorageObjectsSafe(
  supabase: SupabaseClient<Database>,
  bucket: (typeof STORAGE_BUCKETS)[keyof typeof STORAGE_BUCKETS],
  paths: string[]
): Promise<void> {
  if (paths.length === 0) return;
  try {
    const { error } = await supabase.storage.from(bucket).remove(paths);
    if (error) {
      console.error(
        `[storage] Cleanup failed on bucket "${bucket}":`,
        error.message
      );
    }
  } catch (err) {
    console.error(`[storage] Unexpected cleanup error on "${bucket}":`, err);
  }
}

export async function uploadReviewPhotos(
  supabase: SupabaseClient<Database>,
  userId: string,
  orderItemId: string,
  files: File[]
): Promise<
  | { ok: true; publicUrls: string[]; uploadedPaths: string[] }
  | { ok: false; status: 400 | 500; error: string }
> {
  if (files.length > MAX_REVIEW_PHOTO_COUNT) {
    return {
      ok: false,
      status: 400,
      error: `Maksimal ${MAX_REVIEW_PHOTO_COUNT} foto per ulasan.`,
    };
  }

  if (files.length === 0) {
    return { ok: true, publicUrls: [], uploadedPaths: [] };
  }

  // Validate all files completely before uploading any of them
  const validatedFiles: ValidatedBinaryFile<AllowedImageMime>[] = [];
  for (const file of files) {
    const check = await readAndValidateImageFile(file);
    if (!check.ok) {
      return { ok: false, status: 400, error: check.error };
    }
    validatedFiles.push(check);
  }

  const uploadedPaths: string[] = [];
  const publicUrls: string[] = [];

  for (const validated of validatedFiles) {
    if (!validated.ok) continue;
    const objectPath = `${userId}/${orderItemId}/${randomUUID()}.${validated.ext}`;

    const { error: uploadError } = await supabase.storage
      .from(STORAGE_BUCKETS.reviewMedia)
      .upload(objectPath, validated.buffer, {
        contentType: validated.mime,
        cacheControl: '31536000',
        upsert: false,
      });

    if (uploadError) {
      console.error('[storage] Review photo upload error:', uploadError.message);
      await removeStorageObjectsSafe(
        supabase,
        STORAGE_BUCKETS.reviewMedia,
        uploadedPaths
      );
      return {
        ok: false,
        status: 500,
        error: 'Gagal mengunggah foto ulasan ke penyimpanan.',
      };
    }

    uploadedPaths.push(objectPath);
    const { data: urlData } = supabase.storage
      .from(STORAGE_BUCKETS.reviewMedia)
      .getPublicUrl(objectPath);
    publicUrls.push(urlData.publicUrl);
  }

  return { ok: true, publicUrls, uploadedPaths };
}

export async function uploadProductImage(
  supabase: SupabaseClient<Database>,
  folderKey: string,
  file: File
): Promise<
  | { ok: true; publicUrl: string; path: string }
  | { ok: false; status: 400 | 500; error: string }
> {
  const check = await readAndValidateImageFile(file);
  if (!check.ok) {
    return { ok: false, status: 400, error: check.error };
  }

  const safeFolder =
    folderKey
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9-]/g, '-')
      .replace(/-+/g, '-')
      .replace(/^-|-$/g, '')
      .slice(0, 64) || 'catalog';

  const objectPath = `products/${safeFolder}/${randomUUID()}.${check.ext}`;

  const { error: uploadError } = await supabase.storage
    .from(STORAGE_BUCKETS.productMedia)
    .upload(objectPath, check.buffer, {
      contentType: check.mime,
      cacheControl: '31536000',
      upsert: false,
    });

  if (uploadError) {
    console.error('[storage] Product image upload error:', uploadError.message);
    return {
      ok: false,
      status: 500,
      error: 'Gagal mengunggah foto produk ke penyimpanan.',
    };
  }

  const { data: urlData } = supabase.storage
    .from(STORAGE_BUCKETS.productMedia)
    .getPublicUrl(objectPath);

  return {
    ok: true,
    publicUrl: urlData.publicUrl,
    path: objectPath,
  };
}

export async function uploadWarrantyEvidenceVideo(
  supabase: SupabaseClient<Database>,
  userId: string,
  orderId: string,
  file: File
): Promise<
  | { ok: true; relativePath: string }
  | { ok: false; status: 400 | 500; error: string }
> {
  const check = await readAndValidateVideoFile(file);
  if (!check.ok) {
    return { ok: false, status: 400, error: check.error };
  }

  const relativePath = `${userId}/${orderId}/${randomUUID()}.${check.ext}`;

  const { error: uploadError } = await supabase.storage
    .from(STORAGE_BUCKETS.warrantyEvidence)
    .upload(relativePath, check.buffer, {
      contentType: check.mime,
      cacheControl: '3600',
      upsert: false,
    });

  if (uploadError) {
    console.error('[storage] Warranty video upload error:', uploadError.message);
    return {
      ok: false,
      status: 500,
      error: 'Gagal mengunggah video bukti garansi ke penyimpanan privat.',
    };
  }

  // Strictly return relative path; never store or emit a public URL for private buckets
  return { ok: true, relativePath };
}

export function isValidWarrantyEvidencePath(pathValue: string): boolean {
  const trimmed = pathValue.trim();
  if (
    !trimmed ||
    trimmed.startsWith('http://') ||
    trimmed.startsWith('https://') ||
    trimmed.startsWith('/') ||
    trimmed.includes('..') ||
    trimmed.includes('\\')
  ) {
    return false;
  }
  return SAFE_WARRANTY_OBJECT_PATH_REGEX.test(trimmed);
}

export async function createWarrantyEvidenceSignedUrl(
  supabase: SupabaseClient<Database>,
  relativePath: string
): Promise<
  | { ok: true; signedUrl: string; expiresIn: number }
  | { ok: false; status: 400 | 404 | 500; error: string }
> {
  const normalizedPath = relativePath.trim();
  if (!isValidWarrantyEvidencePath(normalizedPath)) {
    return {
      ok: false,
      status: 400,
      error: 'Path video bukti garansi tidak valid.',
    };
  }

  const { data, error } = await supabase.storage
    .from(STORAGE_BUCKETS.warrantyEvidence)
    .createSignedUrl(normalizedPath, WARRANTY_SIGNED_URL_TTL_SECONDS);

  if (error || !data?.signedUrl) {
    const statusCode =
      (error as { statusCode?: string } | null)?.statusCode === '404'
        ? 404
        : 500;
    console.error('[storage] Signed URL error:', error?.message);
    return {
      ok: false,
      status: statusCode,
      error:
        statusCode === 404
          ? 'Berkas video bukti garansi tidak ditemukan di penyimpanan privat.'
          : 'Gagal membuat tautan aman video bukti garansi.',
    };
  }

  return {
    ok: true,
    signedUrl: data.signedUrl,
    expiresIn: WARRANTY_SIGNED_URL_TTL_SECONDS,
  };
}

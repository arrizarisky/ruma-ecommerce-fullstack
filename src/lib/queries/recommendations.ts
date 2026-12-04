import 'server-only';
import type { CatalogProduct, ScoredRecommendation } from '@/types/catalog';
import { getAllActiveProducts } from './products';

const ROOM_COMPATIBILITY_MAP: Record<string, string[]> = {
  Office: ['Office', 'Decor', 'Lighting'],
  'Living Room': ['Living Room', 'Lighting', 'Decor'],
  Bedroom: ['Bedroom', 'Lighting', 'Decor'],
  Kitchen: ['Kitchen', 'Lighting'],
  Decor: ['Living Room', 'Bedroom', 'Office'],
  Lighting: ['Living Room', 'Bedroom', 'Office', 'Kitchen'],
};

const COMPLEMENTARY_CATEGORIES: Record<string, string[]> = {
  Meja: ['Kursi', 'Lampu & Dekorasi', 'Penyimpanan'],
  'Tempat Tidur': ['Penyimpanan', 'Lampu & Dekorasi', 'Meja'],
  'Sofa & Duduk': ['Meja', 'Lampu & Dekorasi', 'Penyimpanan', 'Kursi'],
  Kursi: ['Meja', 'Lampu & Dekorasi', 'Penyimpanan'],
  'Lampu & Dekorasi': ['Meja', 'Kursi', 'Sofa & Duduk', 'Tempat Tidur'],
  Penyimpanan: ['Meja', 'Tempat Tidur', 'Sofa & Duduk', 'Kursi'],
  Multifungsi: ['Kursi', 'Lampu & Dekorasi', 'Penyimpanan'],
};

export interface RecommendationQueryOptions {
  roomType?: string;
  maxLength?: number;
  maxWidth?: number;
  maxHeight?: number;
  viewedIds?: string[];
  wishlistIds?: string[];
  excludeIds?: string[];
  limit?: number;
}

export async function getSmartRecommendations(
  options: RecommendationQueryOptions = {}
): Promise<ScoredRecommendation[]> {
  const allProducts = await getAllActiveProducts();
  if (allProducts.length === 0) return [];

  const excludeSet = new Set(options.excludeIds ?? []);
  const candidates = allProducts.filter((product) => {
    if (excludeSet.has(product.id)) return false;

    if (
      options.maxLength !== undefined ||
      options.maxWidth !== undefined ||
      options.maxHeight !== undefined
    ) {
      const fitsDimension = product.variants.some((v) => {
        if (options.maxLength !== undefined && v.lengthCm > options.maxLength) {
          return false;
        }
        if (options.maxWidth !== undefined && v.widthCm > options.maxWidth) {
          return false;
        }
        if (options.maxHeight !== undefined && v.heightCm > options.maxHeight) {
          return false;
        }
        return true;
      });
      if (!fitsDimension) return false;
    }

    return true;
  });

  // Resolve seed products (either explicitly provided or default flagship space-savers)
  const wishlistSeeds: CatalogProduct[] = (options.wishlistIds ?? [])
    .map((id) => allProducts.find((p) => p.id === id))
    .filter((p): p is CatalogProduct => Boolean(p));

  const viewedSeeds: CatalogProduct[] = (options.viewedIds ?? [])
    .map((id) => allProducts.find((p) => p.id === id))
    .filter((p): p is CatalogProduct => Boolean(p));

  const fallbackSeeds =
    wishlistSeeds.length === 0 && viewedSeeds.length === 0
      ? allProducts.filter((p) => p.isBestSeller || p.isSpaceSaver).slice(0, 3)
      : [];

  const seedIdSet = new Set([
    ...wishlistSeeds.map((p) => p.id),
    ...viewedSeeds.map((p) => p.id),
  ]);

  const scored: ScoredRecommendation[] = candidates.map((candidate) => {
    let bestScore = 0;
    let bestReason =
      'Pilihan unggulan RUMA dengan konstruksi hemat ruang dan material Grade E0';
    let bestSourceType: ScoredRecommendation['sourceType'] = 'smart';
    let bestBadge = 'Rekomendasi Cerdas';

    // 1. RoomType explicit filter boost
    if (options.roomType && candidate.roomType) {
      const targetRoom = options.roomType.toLowerCase();
      const candidateRoom = candidate.roomType.toLowerCase();
      if (candidateRoom === targetRoom) {
        bestScore = 88;
        bestSourceType = 'room';
        bestBadge = `Harmoni ${candidate.roomType}`;
        bestReason = `Dirancang proporsional untuk menata area ${candidate.roomType} secara efisien`;
      } else {
        const compatible = ROOM_COMPATIBILITY_MAP[options.roomType] ?? [];
        if (compatible.some((r) => r.toLowerCase() === candidateRoom)) {
          bestScore = 62;
          bestSourceType = 'room';
          bestBadge = 'Selaras Ruangan';
          bestReason = `Mudah dipadukan dengan tata letak ${options.roomType} Anda`;
        }
      }
    }

    // 2. Wishlist complementarity
    for (const wProd of wishlistSeeds) {
      let score = 0;
      const complements = COMPLEMENTARY_CATEGORIES[wProd.categoryName] ?? [];
      if (complements.includes(candidate.categoryName)) score += 48;
      if (wProd.roomType && candidate.roomType === wProd.roomType) score += 34;
      if (candidate.isSpaceSaver) score += 12;

      if (score > bestScore) {
        bestScore = score;
        bestSourceType = 'wishlist';
        bestBadge = 'Pelengkap Wishlist';
        bestReason = `Pelengkap ideal untuk ${wProd.name.split('"')[0].trim()} di daftar simpan Anda`;
      }
    }

    // 3. Viewed or flagship seed complementarity
    const activeViewed = viewedSeeds.length > 0 ? viewedSeeds : fallbackSeeds;
    for (const vProd of activeViewed) {
      let score = 0;
      const complements = COMPLEMENTARY_CATEGORIES[vProd.categoryName] ?? [];
      if (complements.includes(candidate.categoryName)) score += 44;
      if (vProd.roomType && candidate.roomType === vProd.roomType) score += 30;
      if (candidate.isSpaceSaver) score += 12;
      if (candidate.isBestSeller) score += 10;

      if (score > bestScore) {
        bestScore = score;
        bestSourceType = viewedSeeds.length > 0 ? 'viewed' : 'smart';
        bestBadge =
          viewedSeeds.length > 0 ? 'Pasangan Serasi' : 'Kurasi Hunian Kompak';
        bestReason = `Serasi dipadukan bersama ${vProd.name.split('"')[0].trim()} untuk ruang kompak`;
      }
    }

    if (bestScore === 0) {
      bestScore =
        50 +
        (candidate.isSpaceSaver ? 16 : 0) +
        (candidate.isBestSeller ? 14 : 0) +
        (candidate.rating ?? 4.8) * 3;
    }

    if (seedIdSet.has(candidate.id)) {
      bestScore = Math.round(bestScore * 0.45);
    }

    const matchPercent = Math.min(
      99,
      Math.max(82, Math.round(74 + (bestScore / 115) * 25))
    );

    return {
      product: candidate,
      score: bestScore,
      matchPercent,
      reason: bestReason,
      sourceType: bestSourceType,
      badgeLabel: bestBadge,
    };
  });

  scored.sort((a, b) => b.score - a.score);
  return options.limit ? scored.slice(0, options.limit) : scored;
}

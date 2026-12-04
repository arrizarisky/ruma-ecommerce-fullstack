import 'server-only';
import { cache } from 'react';
import { createClient } from '@/lib/supabase/server';
import { productSlugParamsSchema } from '@/lib/validators/catalog';
import type {
  AssemblyStep,
  CatalogCategory,
  CatalogFilterParams,
  CatalogProduct,
  CatalogVariant,
  CompactDimensions,
  ProductDetailResult,
  ProductGalleryItem,
  VerifiedProductReview,
} from '@/types/catalog';
import type { Json, Tables } from '@/types/database';

type ProductRow = Tables<'products'>;
type CategoryRow = Tables<'categories'>;
type VariantRow = Tables<'product_variants'>;

export interface RawProductWithRelations extends ProductRow {
  categories: Pick<CategoryRow, 'id' | 'name' | 'slug' | 'room_type'> | null;
  product_variants: VariantRow[] | null;
  reviews: Array<{ rating: number }> | null;
}

const PRODUCT_SELECT = `
  id,
  category_id,
  name,
  slug,
  tagline,
  description,
  base_price,
  original_price,
  room_type,
  is_customizable,
  is_multifunctional,
  assembly_available,
  assembly_fee,
  assembly_manual_url,
  ar_model_url,
  features,
  materials,
  gallery,
  compact_dimensions,
  weight_capacity_kg,
  assembly_difficulty,
  assembly_steps,
  is_best_seller,
  is_space_saver,
  is_new,
  is_active,
  created_at,
  updated_at,
  categories (
    id,
    name,
    slug,
    room_type
  ),
  product_variants (
    id,
    product_id,
    sku,
    color_name,
    color_hex,
    material_name,
    length_cm,
    width_cm,
    height_cm,
    weight_gram,
    price,
    stock,
    image_url,
    created_at
  ),
  reviews (
    rating
  )
`;

const SEARCH_SYNONYMS: Record<string, string[]> = {
  desks: ['meja', 'desk', 'nookdesk', 'office'],
  desk: ['meja', 'desk', 'nookdesk', 'office'],
  'office chairs': ['kursi', 'office', 'ergonomis', 'gaming', 'swivel'],
  'lounge chairs': ['kursi', 'lounge', 'santai', 'komorebi', 'wingback'],
  bookcases: ['penyimpanan', 'rak', 'partisi', 'griddivider'],
  'office storage': ['penyimpanan', 'rak', 'laci', 'nightstand'],
  'filing cabinets': ['penyimpanan', 'laci', 'nightstand'],
  cubicles: ['partisi', 'office', 'meja'],
  'home office': ['office', 'kerja', 'meja', 'kursi'],
  'living room': ['living room', 'sofa', 'kursi', 'santai'],
  bedroom: ['bedroom', 'tempat tidur', 'ranjang', 'nightstand'],
  'dining room': ['kitchen', 'makan', 'drop-leaf', 'stool', 'bentwood'],
  'dining sets': ['kitchen', 'makan', 'drop-leaf', 'bentwood'],
  lighting: ['lighting', 'lampu'],
  sofa: ['sofa', 'daybed', 'kursi'],
  'outdoor sofas': ['sofa', 'santai'],
  'patio sets': ['kursi', 'rotan', 'santai'],
  'outdoor tables': ['meja'],
  bathroom: ['penyimpanan', 'lampu'],
  'children’s room': ['tempat tidur', 'meja', 'penyimpanan'],
  "children's room": ['tempat tidur', 'meja', 'penyimpanan'],
  hammocks: ['santai', 'bean bag', 'rotan'],
  umbrellas: ['lampu', 'dekorasi'],
};

const COLOR_GROUP_TERMS: Record<string, string[]> = {
  brown: ['brown', 'oak', 'walnut', 'cokelat', 'birch', 'cognac', 'caramel', 'tembakau', 'beech', 'honey', 'krem', 'oat'],
  grey: ['grey', 'gray', 'abu'],
  black: ['black', 'hitam', 'charcoal'],
  green: ['green', 'hijau', 'sage'],
  red: ['red', 'merah', 'terracotta'],
  orange: ['orange', 'terracotta', 'karamel', 'caramel'],
  blue: ['blue', 'biru'],
  white: ['white', 'putih', 'krem', 'oat'],
};

const MATERIAL_GROUP_TERMS: Record<string, string[]> = {
  metal: ['metal', 'baja', 'steel', 'chrome', 'galvanis', 'stainless', 'kuningan'],
  wood: ['wood', 'kayu', 'oak', 'walnut', 'birch', 'beech', 'mahoni', 'pine', 'rubberwood', 'plywood', 'partikel', 'rotan', 'rattan', 'ash'],
  upholstered: ['upholstered', 'kain', 'linen', 'velvet', 'beludru', 'kulit', 'leather', 'boucle', 'mesh', 'foam', 'katun', 'busa'],
  glass: ['glass', 'kaca', 'keramik', 'ceramic'],
  plastic: ['plastic', 'plastik', 'nylon', 'nilon', 'hpl', 'melamine', 'eps'],
};

function parseGallery(json: Json): ProductGalleryItem[] {
  if (!Array.isArray(json)) return [];
  const items: ProductGalleryItem[] = [];
  for (const entry of json) {
    if (entry && typeof entry === 'object' && !Array.isArray(entry)) {
      const obj = entry as Record<string, unknown>;
      const url = typeof obj.url === 'string' ? obj.url : '';
      if (!url) continue;
      const type =
        obj.type === 'studio' || obj.type === 'lifestyle' || obj.type === 'detail'
          ? obj.type
          : 'studio';
      const caption = typeof obj.caption === 'string' ? obj.caption : '';
      items.push({ type, url, caption });
    }
  }
  return items;
}

function parseCompactDimensions(json: Json | null): CompactDimensions | null {
  if (!json || typeof json !== 'object' || Array.isArray(json)) return null;
  const obj = json as Record<string, unknown>;
  const length = Number(obj.length);
  const width = Number(obj.width);
  const height = Number(obj.height);
  if (!Number.isFinite(length) || !Number.isFinite(width) || !Number.isFinite(height)) {
    return null;
  }
  return {
    length,
    width,
    height,
    description: typeof obj.description === 'string' ? obj.description : '',
  };
}

function parseAssemblySteps(json: Json): AssemblyStep[] {
  if (!Array.isArray(json)) return [];
  const steps: AssemblyStep[] = [];
  for (const entry of json) {
    if (entry && typeof entry === 'object' && !Array.isArray(entry)) {
      const obj = entry as Record<string, unknown>;
      const step = Number(obj.step);
      const title = typeof obj.title === 'string' ? obj.title : '';
      const instruction = typeof obj.instruction === 'string' ? obj.instruction : '';
      if (Number.isFinite(step) && title) {
        steps.push({ step, title, instruction });
      }
    }
  }
  return steps.sort((a, b) => a.step - b.step);
}

export function mapVariantRow(row: VariantRow): CatalogVariant {
  return {
    id: row.id,
    productId: row.product_id,
    sku: row.sku,
    colorName: row.color_name,
    colorHex: row.color_hex,
    materialName: row.material_name,
    lengthCm: row.length_cm,
    widthCm: row.width_cm,
    heightCm: row.height_cm,
    weightGram: row.weight_gram,
    price: row.price,
    stock: row.stock,
    imageUrl: row.image_url,
  };
}

export function mapProductRow(row: RawProductWithRelations): CatalogProduct {
  const variants = [...(row.product_variants ?? [])]
    .sort((a, b) => a.created_at.localeCompare(b.created_at))
    .map(mapVariantRow);

  const fallbackVariant: CatalogVariant = variants[0] ?? {
    id: row.id,
    productId: row.id,
    sku: row.slug.toUpperCase(),
    colorName: 'Natural',
    colorHex: '#D2B48C',
    materialName: row.materials?.[0] ?? 'Solid Wood',
    lengthCm: 80,
    widthCm: 50,
    heightCm: 75,
    weightGram: 10000,
    price: row.base_price,
    stock: 0,
    imageUrl:
      parseGallery(row.gallery)[0]?.url ?? '/images/banner-wood-chair.webp',
  };

  const reviewRows = row.reviews ?? [];
  const reviewCount = reviewRows.length;
  const rating =
    reviewCount > 0
      ? Math.round(
          (reviewRows.reduce((sum, r) => sum + r.rating, 0) / reviewCount) * 10
        ) / 10
      : null;

  return {
    id: row.id,
    categoryId: row.category_id,
    categoryName: row.categories?.name ?? 'Furnitur',
    categorySlug: row.categories?.slug ?? 'furnitur',
    name: row.name,
    slug: row.slug,
    tagline: row.tagline ?? '',
    description: row.description,
    basePrice: row.base_price,
    originalPrice: row.original_price,
    roomType: row.room_type ?? row.categories?.room_type ?? null,
    isCustomizable: row.is_customizable,
    isMultifunctional: row.is_multifunctional,
    assemblyAvailable: row.assembly_available,
    assemblyFee: row.assembly_fee,
    assemblyManualUrl: row.assembly_manual_url,
    arModelUrl: row.ar_model_url,
    features: row.features ?? [],
    materials: row.materials ?? [],
    gallery: parseGallery(row.gallery),
    dimensions: {
      length: fallbackVariant.lengthCm,
      width: fallbackVariant.widthCm,
      height: fallbackVariant.heightCm,
    },
    compactDimensions: parseCompactDimensions(row.compact_dimensions),
    weightKg: Math.round((fallbackVariant.weightGram / 1000) * 10) / 10,
    weightCapacityKg: row.weight_capacity_kg,
    assemblyDifficulty: row.assembly_difficulty,
    assemblySteps: parseAssemblySteps(row.assembly_steps),
    isBestSeller: row.is_best_seller,
    isSpaceSaver: row.is_space_saver,
    isNew: row.is_new,
    inStock: variants.some((v) => v.stock > 0),
    rating,
    reviewCount,
    variants: variants.length > 0 ? variants : [fallbackVariant],
    defaultVariant: fallbackVariant,
  };
}

function matchesSearchQuery(product: CatalogProduct, q: string): boolean {
  const normalized = q.trim().toLowerCase();
  if (!normalized) return true;

  const haystack = [
    product.name,
    product.tagline,
    product.description,
    product.categoryName,
    product.categorySlug,
    product.roomType ?? '',
    ...product.materials,
    ...product.features,
    ...product.variants.flatMap((v) => [v.colorName, v.materialName, v.sku]),
  ]
    .join(' ')
    .toLowerCase();

  if (haystack.includes(normalized)) {
    return true;
  }

  const synonyms = SEARCH_SYNONYMS[normalized];
  if (synonyms && synonyms.some((term) => haystack.includes(term))) {
    return true;
  }

  const words = normalized.split(/\s+/).filter((w) => w.length >= 2);
  if (words.length > 1 && words.every((w) => haystack.includes(w))) {
    return true;
  }

  return false;
}

function matchesColorFilter(variant: CatalogVariant, colorFilter: string): boolean {
  const normalized = colorFilter.trim().toLowerCase();
  if (!normalized) return true;
  const terms = COLOR_GROUP_TERMS[normalized] ?? [normalized];
  const colorLower = variant.colorName.toLowerCase();
  return terms.some((t) => colorLower.includes(t));
}

function matchesMaterialFilter(
  product: CatalogProduct,
  selectedMaterials: string[]
): boolean {
  if (selectedMaterials.length === 0) return true;
  const matHaystack = [
    ...product.materials,
    ...product.variants.map((v) => v.materialName),
  ]
    .join(' ')
    .toLowerCase();

  return selectedMaterials.some((selected) => {
    const key = selected.trim().toLowerCase();
    const terms = MATERIAL_GROUP_TERMS[key] ?? [key];
    return terms.some((t) => matHaystack.includes(t));
  });
}

function matchesCategoryOrRoom(
  product: CatalogProduct,
  category?: string,
  room?: string
): boolean {
  if (category && category.toLowerCase() !== 'all' && category.toLowerCase() !== 'semua') {
    const normCat = category.trim().toLowerCase();
    const matchName = product.categoryName.toLowerCase() === normCat;
    const matchSlug = product.categorySlug.toLowerCase() === normCat;
    const matchRoom = (product.roomType ?? '').toLowerCase() === normCat;
    if (!matchName && !matchSlug && !matchRoom) {
      return false;
    }
  }

  if (room && room.toLowerCase() !== 'all') {
    const normRoom = room.trim().toLowerCase();
    if ((product.roomType ?? '').toLowerCase() !== normRoom) {
      return false;
    }
  }

  return true;
}

export async function getCategories(): Promise<CatalogCategory[]> {
  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from('categories')
      .select('id, name, slug, room_type')
      .order('name', { ascending: true });

    if (error) {
      console.error('[queries/products] Failed to load categories:', error.message);
      return [];
    }

    return (data ?? []).map((row) => ({
      id: row.id,
      name: row.name,
      slug: row.slug,
      roomType: row.room_type,
    }));
  } catch (err) {
    console.error('[queries/products] Unexpected error loading categories:', err);
    return [];
  }
}

export async function getAllActiveProducts(): Promise<CatalogProduct[]> {
  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from('products')
      .select(PRODUCT_SELECT)
      .eq('is_active', true)
      .order('is_best_seller', { ascending: false })
      .order('created_at', { ascending: true });

    if (error) {
      console.error('[queries/products] Failed to load active products:', error.message);
      return [];
    }

    return ((data ?? []) as unknown as RawProductWithRelations[]).map(
      mapProductRow
    );
  } catch (err) {
    console.error('[queries/products] Unexpected error loading products:', err);
    return [];
  }
}

export async function getProductsByIds(ids: string[]): Promise<CatalogProduct[]> {
  if (ids.length === 0) return [];
  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from('products')
      .select(PRODUCT_SELECT)
      .eq('is_active', true)
      .in('id', ids);

    if (error) {
      console.error('[queries/products] Failed to load products by ids:', error.message);
      return [];
    }

    const mapped = ((data ?? []) as unknown as RawProductWithRelations[]).map(
      mapProductRow
    );
    const byId = new Map(mapped.map((p) => [p.id, p]));
    return ids.map((id) => byId.get(id)).filter((p): p is CatalogProduct => Boolean(p));
  } catch (err) {
    console.error('[queries/products] Unexpected error loading products by ids:', err);
    return [];
  }
}

export interface CatalogQueryResult {
  products: CatalogProduct[];
  totalResults: number;
  page: number;
  itemsPerPage: number;
  totalPages: number;
}

export async function getCatalogProducts(
  params: CatalogFilterParams
): Promise<CatalogQueryResult> {
  const itemsPerPage = 12;
  try {
    const supabase = await createClient();

    const hasVariantIndexFilter =
      params.maxLength !== undefined ||
      params.maxWidth !== undefined ||
      params.maxHeight !== undefined ||
      params.minPrice !== undefined ||
      params.maxPrice !== undefined ||
      params.availability !== 'all';

    let matchingProductIds: string[] | null = null;

    // Stage 1: Query indexed `product_variants` (`idx_variants_dimensions`) when variant filters exist
    if (hasVariantIndexFilter) {
      let variantQuery = supabase
        .from('product_variants')
        .select('product_id, color_name, length_cm, width_cm, height_cm, price, stock');

      if (params.maxLength !== undefined) {
        variantQuery = variantQuery.lte('length_cm', params.maxLength);
      }
      if (params.maxWidth !== undefined) {
        variantQuery = variantQuery.lte('width_cm', params.maxWidth);
      }
      if (params.maxHeight !== undefined) {
        variantQuery = variantQuery.lte('height_cm', params.maxHeight);
      }
      if (params.minPrice !== undefined) {
        variantQuery = variantQuery.gte('price', params.minPrice);
      }
      if (params.maxPrice !== undefined) {
        variantQuery = variantQuery.lte('price', params.maxPrice);
      }
      if (params.availability === 'in-stock') {
        variantQuery = variantQuery.gt('stock', 0);
      } else if (params.availability === 'out-of-stock') {
        variantQuery = variantQuery.eq('stock', 0);
      }

      const { data: variantRows, error: variantError } = await variantQuery;
      if (variantError) {
        console.error(
          '[queries/products] Variant filter query error:',
          variantError.message
        );
        return {
          products: [],
          totalResults: 0,
          page: 1,
          itemsPerPage,
          totalPages: 1,
        };
      }

      const filteredVariants = (variantRows ?? []).filter((row) => {
        if (!params.color) return true;
        const terms =
          COLOR_GROUP_TERMS[params.color.toLowerCase()] ?? [
            params.color.toLowerCase(),
          ];
        const colorLower = row.color_name.toLowerCase();
        return terms.some((t) => colorLower.includes(t));
      });

      matchingProductIds = Array.from(
        new Set(filteredVariants.map((row) => row.product_id))
      );

      if (matchingProductIds.length === 0) {
        return {
          products: [],
          totalResults: 0,
          page: 1,
          itemsPerPage,
          totalPages: 1,
        };
      }
    }

    // Stage 2: Fetch active products with full variants & review scores (via RLS)
    let productQuery = supabase
      .from('products')
      .select(PRODUCT_SELECT)
      .eq('is_active', true);

    if (matchingProductIds !== null) {
      productQuery = productQuery.in('id', matchingProductIds);
    }
    if (params.spaceSaver === true) {
      productQuery = productQuery.eq('is_space_saver', true);
    }
    if (params.assembly === true) {
      productQuery = productQuery.eq('assembly_available', true);
    }

    const { data, error } = await productQuery.order('created_at', {
      ascending: true,
    });

    if (error) {
      console.error('[queries/products] Product query error:', error.message);
      return {
        products: [],
        totalResults: 0,
        page: 1,
        itemsPerPage,
        totalPages: 1,
      };
    }

    let products = ((data ?? []) as unknown as RawProductWithRelations[]).map(
      mapProductRow
    );

    // Refine category/room, bilingual search query, color-only & material filters
    products = products.filter((product) => {
      if (!matchesCategoryOrRoom(product, params.category, params.room)) {
        return false;
      }
      if (params.q && !matchesSearchQuery(product, params.q)) {
        return false;
      }
      if (
        params.color &&
        !product.variants.some((v) => matchesColorFilter(v, params.color!))
      ) {
        return false;
      }
      if (!matchesMaterialFilter(product, params.materials)) {
        return false;
      }
      return true;
    });

    // Apply sorting
    switch (params.sort) {
      case 'price-asc':
        products.sort((a, b) => a.basePrice - b.basePrice);
        break;
      case 'price-desc':
        products.sort((a, b) => b.basePrice - a.basePrice);
        break;
      case 'rating':
        products.sort((a, b) => (b.rating ?? 0) - (a.rating ?? 0));
        break;
      case 'discount':
        products.sort((a, b) => {
          const discA =
            a.originalPrice && a.originalPrice > a.basePrice
              ? (a.originalPrice - a.basePrice) / a.originalPrice
              : 0;
          const discB =
            b.originalPrice && b.originalPrice > b.basePrice
              ? (b.originalPrice - b.basePrice) / b.originalPrice
              : 0;
          return discB - discA;
        });
        break;
      case 'newest':
        products.sort((a, b) => Number(b.isNew) - Number(a.isNew));
        break;
      default:
        products.sort((a, b) => Number(b.isBestSeller) - Number(a.isBestSeller));
        break;
    }

    const totalResults = products.length;
    const totalPages = Math.max(1, Math.ceil(totalResults / itemsPerPage));
    const safePage = Math.min(Math.max(1, params.page), totalPages);
    const startIndex = (safePage - 1) * itemsPerPage;

    return {
      products: products.slice(startIndex, startIndex + itemsPerPage),
      totalResults,
      page: safePage,
      itemsPerPage,
      totalPages,
    };
  } catch (err) {
    console.error('[queries/products] Unexpected error in getCatalogProducts:', err);
    return {
      products: [],
      totalResults: 0,
      page: 1,
      itemsPerPage,
      totalPages: 1,
    };
  }
}

function maskCustomerName(fullName: string): { displayName: string; initials: string } {
  const cleaned = fullName.trim().replace(/\s+/g, ' ');
  if (!cleaned) {
    return { displayName: 'Pelanggan RUMA', initials: 'PR' };
  }
  const parts = cleaned.split(' ');
  const first = parts[0];
  const lastInitial = parts.length > 1 ? `${parts[parts.length - 1].charAt(0).toUpperCase()}.` : '';
  const initials =
    parts.length > 1
      ? `${first.charAt(0)}${parts[parts.length - 1].charAt(0)}`.toUpperCase()
      : first.slice(0, 2).toUpperCase();
  return {
    displayName: lastInitial ? `${first} ${lastInitial}` : first,
    initials,
  };
}

function formatAnonymousReviewer(userId: string): {
  displayName: string;
  initials: string;
} {
  const code = userId.replace(/-/g, '').slice(0, 4).toUpperCase() || 'RUMA';
  return {
    displayName: `Pembeli RUMA #${code}`,
    initials: 'PR',
  };
}

export const getProductBySlug = cache(
  async (rawSlug: string): Promise<ProductDetailResult | null> => {
    const parsedSlug = productSlugParamsSchema.safeParse({ slug: rawSlug });
    if (!parsedSlug.success) {
      return null;
    }

    try {
      const supabase = await createClient();
      const { data, error } = await supabase
        .from('products')
        .select(
          `
          id,
          category_id,
          name,
          slug,
          tagline,
          description,
          base_price,
          original_price,
          room_type,
          is_customizable,
          is_multifunctional,
          assembly_available,
          assembly_fee,
          assembly_manual_url,
          ar_model_url,
          features,
          materials,
          gallery,
          compact_dimensions,
          weight_capacity_kg,
          assembly_difficulty,
          assembly_steps,
          is_best_seller,
          is_space_saver,
          is_new,
          is_active,
          created_at,
          updated_at,
          categories (
            id,
            name,
            slug,
            room_type
          ),
          product_variants (
            id,
            product_id,
            sku,
            color_name,
            color_hex,
            material_name,
            length_cm,
            width_cm,
            height_cm,
            weight_gram,
            price,
            stock,
            image_url,
            created_at
          ),
          reviews (
            id,
            user_id,
            product_id,
            rating,
            comment,
            room_size_tag,
            media_urls,
            created_at
          )
        `
        )
        .eq('slug', parsedSlug.data.slug)
        .eq('is_active', true)
        .maybeSingle();

      if (error) {
        console.error('[queries/products] Failed to load product by slug:', error.message);
        return null;
      }

      if (!data) {
        return null;
      }

      const rawReviews = Array.isArray(data.reviews) ? [...data.reviews] : [];
      rawReviews.sort((a, b) => b.created_at.localeCompare(a.created_at));

      // Respect RLS on `public.profiles`: only read profiles when authenticated
      // (returns own profile or all if admin); never touch `admin.ts`.
      const profileNameById = new Map<string, string>();
      if (rawReviews.length > 0) {
        const {
          data: { user },
        } = await supabase.auth.getUser();
        if (user) {
          const reviewerIds = Array.from(new Set(rawReviews.map((r) => r.user_id)));
          const { data: profiles } = await supabase
            .from('profiles')
            .select('id, full_name')
            .in('id', reviewerIds);
          for (const p of profiles ?? []) {
            if (p.full_name?.trim()) {
              profileNameById.set(p.id, p.full_name);
            }
          }
        }
      }

      const reviews: VerifiedProductReview[] = rawReviews.map((rev) => {
        const knownName = profileNameById.get(rev.user_id);
        const formatted = knownName
          ? maskCustomerName(knownName)
          : formatAnonymousReviewer(rev.user_id);
        return {
          id: rev.id,
          productId: rev.product_id,
          rating: rev.rating,
          comment: rev.comment,
          roomSizeTag: rev.room_size_tag,
          mediaUrls: rev.media_urls ?? [],
          createdAt: rev.created_at,
          authorDisplayName: formatted.displayName,
          authorInitials: formatted.initials,
          verifiedBuyer: true,
        };
      });

      const product = mapProductRow(data as unknown as RawProductWithRelations);

      const allProducts = await getAllActiveProducts();
      const others = allProducts.filter((p) => p.id !== product.id);
      const sameCategory = others.filter((p) => p.categoryId === product.categoryId);
      const sameRoom = others.filter(
        (p) =>
          p.categoryId !== product.categoryId &&
          Boolean(product.roomType) &&
          p.roomType === product.roomType
      );
      const spaceSavers = others.filter(
        (p) =>
          p.categoryId !== product.categoryId &&
          p.roomType !== product.roomType &&
          p.isSpaceSaver
      );
      const remaining = others.filter(
        (p) =>
          p.categoryId !== product.categoryId &&
          p.roomType !== product.roomType &&
          !p.isSpaceSaver
      );

      const relatedProducts = [
        ...sameCategory,
        ...sameRoom,
        ...spaceSavers,
        ...remaining,
      ].slice(0, 8);

      return {
        product,
        reviews,
        relatedProducts,
      };
    } catch (err) {
      console.error('[queries/products] Unexpected error in getProductBySlug:', err);
      return null;
    }
  }
);

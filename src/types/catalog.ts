export interface ProductGalleryItem {
  type: 'studio' | 'lifestyle' | 'detail';
  url: string;
  caption: string;
}

export interface CompactDimensions {
  length: number;
  width: number;
  height: number;
  description: string;
}

export interface AssemblyStep {
  step: number;
  title: string;
  instruction: string;
}

export interface CatalogCategory {
  id: string;
  name: string;
  slug: string;
  roomType: string;
}

export interface CatalogVariant {
  id: string;
  productId: string;
  sku: string;
  colorName: string;
  colorHex: string;
  materialName: string;
  lengthCm: number;
  widthCm: number;
  heightCm: number;
  weightGram: number;
  price: number;
  stock: number;
  imageUrl: string;
}

export interface CatalogProduct {
  id: string;
  categoryId: string;
  categoryName: string;
  categorySlug: string;
  name: string;
  slug: string;
  tagline: string;
  description: string;
  basePrice: number;
  originalPrice: number | null;
  roomType: string | null;
  isCustomizable: boolean;
  isMultifunctional: boolean;
  assemblyAvailable: boolean;
  assemblyFee: number;
  assemblyManualUrl: string | null;
  arModelUrl: string | null;
  features: string[];
  materials: string[];
  gallery: ProductGalleryItem[];
  dimensions: {
    length: number;
    width: number;
    height: number;
  };
  compactDimensions: CompactDimensions | null;
  weightKg: number;
  weightCapacityKg: number | null;
  assemblyDifficulty: string | null;
  assemblySteps: AssemblyStep[];
  isBestSeller: boolean;
  isSpaceSaver: boolean;
  isNew: boolean;
  inStock: boolean;
  rating: number | null;
  reviewCount: number;
  variants: CatalogVariant[];
  defaultVariant: CatalogVariant;
}

export interface RoomHotspotItem {
  id: string;
  roomId: string;
  roomSceneId: string;
  productId: string;
  variantId: string | null;
  defaultVariantId: string | null;
  xPercent: number;
  yPercent: number;
  sortOrder: number;
  note: string | null;
  product: CatalogProduct | null;
  variant: CatalogVariant | null;
}

export interface RoomWithHotspots {
  id: string;
  name: string;
  title: string;
  subtitle: string;
  slug: string;
  roomType: string;
  dimensionsLabel: string;
  description: string;
  coverImageUrl: string;
  imageUrl: string;
  bundleDiscountPercent: number;
  sortOrder: number;
  hotspots: RoomHotspotItem[];
}

export interface BlogPostSummary {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  coverImageUrl: string;
  category: string;
  authorName: string;
  readTimeMinutes: number;
  relatedProductIds: string[];
  publishedAt: string;
}

export interface BlogPostDetail extends BlogPostSummary {
  contentMarkdown: string;
  relatedProducts: CatalogProduct[];
}

export interface ScoredRecommendation {
  product: CatalogProduct;
  score: number;
  matchPercent: number;
  reason: string;
  sourceType: 'viewed' | 'wishlist' | 'room' | 'smart';
  badgeLabel: string;
}

export type CatalogSortOption =
  | 'default'
  | 'price-asc'
  | 'price-desc'
  | 'rating'
  | 'discount'
  | 'newest';

export type CatalogAvailabilityOption = 'all' | 'in-stock' | 'out-of-stock';

export interface CatalogFilterParams {
  q?: string;
  category?: string;
  room?: string;
  maxLength?: number;
  maxWidth?: number;
  maxHeight?: number;
  minPrice?: number;
  maxPrice?: number;
  color?: string;
  materials: string[];
  availability: CatalogAvailabilityOption;
  spaceSaver?: boolean;
  assembly?: boolean;
  sort: CatalogSortOption;
  page: number;
  filter?: 'dimensions';
}

export interface VerifiedProductReview {
  id: string;
  productId: string;
  rating: number;
  comment: string;
  roomSizeTag: string | null;
  mediaUrls: string[];
  createdAt: string;
  authorDisplayName: string;
  authorInitials: string;
  verifiedBuyer: true;
}

export interface ProductDetailResult {
  product: CatalogProduct;
  reviews: VerifiedProductReview[];
  relatedProducts: CatalogProduct[];
}

export interface WishlistItemWithProduct {
  productId: string;
  createdAt: string;
  product: CatalogProduct;
}

export interface MoodboardCanvasNode {
  instanceId: string;
  productId: string;
  variantId: string | null;
  x: number;
  y: number;
  scale: number;
  rotation: number;
  zIndex: number;
}

export type MoodboardRoomShape = 'rectangle' | 'l-shape';

export type MoodboardCutoutCorner =
  | 'top-left'
  | 'top-right'
  | 'bottom-left'
  | 'bottom-right';

export interface MoodboardFloorplanConfig {
  widthCm: number;
  lengthCm: number;
  shape: MoodboardRoomShape;
  cutoutCorner: MoodboardCutoutCorner;
  cutoutWidthCm: number;
  cutoutLengthCm: number;
}

export interface UserMoodboard {
  id: string;
  title: string;
  roomWidthCm: number | null;
  roomLengthCm: number | null;
  roomShape: MoodboardRoomShape;
  cutoutCorner: MoodboardCutoutCorner;
  cutoutWidthCm: number;
  cutoutLengthCm: number;
  canvasState: MoodboardCanvasNode[];
  createdAt: string;
  updatedAt: string;
}

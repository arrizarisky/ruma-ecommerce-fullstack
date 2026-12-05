import type { ProductGalleryItem } from '@/types/catalog';

export interface AdminCategoryOption {
  id: string;
  name: string;
  slug: string;
  room_type: string;
}

export interface AdminVariantDTO {
  id: string;
  product_id: string;
  sku: string;
  color_name: string;
  color_hex: string;
  material_name: string;
  length_cm: number;
  width_cm: number;
  height_cm: number;
  weight_gram: number;
  price: number;
  stock: number;
  image_url: string;
  created_at: string;
}

export interface AdminProductDTO {
  id: string;
  category_id: string;
  category_name: string;
  name: string;
  slug: string;
  tagline: string;
  description: string;
  base_price: number;
  original_price: number | null;
  room_type: string | null;
  is_customizable: boolean;
  is_multifunctional: boolean;
  assembly_available: boolean;
  assembly_fee: number;
  assembly_manual_url: string | null;
  features: string[];
  materials: string[];
  gallery: ProductGalleryItem[];
  is_best_seller: boolean;
  is_space_saver: boolean;
  is_new: boolean;
  is_active: boolean;
  review_count: number;
  created_at: string;
  updated_at: string;
  variants: AdminVariantDTO[];
}

export interface AdminProductsCatalogPayload {
  products: AdminProductDTO[];
  categories: AdminCategoryOption[];
}

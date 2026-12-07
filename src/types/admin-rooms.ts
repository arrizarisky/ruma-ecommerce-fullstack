export interface AdminRoomVariantOption {
  id: string;
  product_id: string;
  sku: string;
  color_name: string;
  color_hex: string;
  material_name: string;
  length_cm: number;
  width_cm: number;
  height_cm: number;
  price: number;
  stock: number;
  image_url: string;
}

export interface AdminRoomProductOption {
  id: string;
  name: string;
  slug: string;
  category_name: string;
  base_price: number;
  is_active: boolean;
  thumbnail_url: string;
  variants: AdminRoomVariantOption[];
}

export interface AdminRoomHotspotDTO {
  id: string;
  room_scene_id: string;
  product_id: string;
  variant_id: string | null;
  x_percent: number;
  y_percent: number;
  sort_order: number;
  note: string | null;
  product_name: string;
  product_slug: string;
  product_is_active: boolean;
  variant_label: string | null;
  variant_price: number | null;
  variant_image_url: string | null;
}

export interface AdminRoomSceneDTO {
  id: string;
  title: string;
  subtitle: string;
  slug: string;
  dimensions_label: string;
  description: string;
  image_url: string;
  bundle_discount_percent: number;
  sort_order: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  hotspots: AdminRoomHotspotDTO[];
}

export interface AdminRoomsPagePayload {
  scenes: AdminRoomSceneDTO[];
  products: AdminRoomProductOption[];
}

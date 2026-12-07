export interface AdminBlogPostDTO {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  content_markdown: string;
  cover_image_url: string;
  category: string;
  author_name: string;
  read_time_minutes: number;
  related_product_ids: string[];
  is_published: boolean;
  published_at: string;
  created_at: string;
}

export interface AdminBlogProductOption {
  id: string;
  name: string;
  slug: string;
  category_name: string;
  base_price: number;
  thumbnail_url: string;
}

export interface AdminBlogPagePayload {
  posts: AdminBlogPostDTO[];
  products: AdminBlogProductOption[];
}

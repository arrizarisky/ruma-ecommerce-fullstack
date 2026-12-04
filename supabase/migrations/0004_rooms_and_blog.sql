-- 6. SHOP BY ROOM & EDITORIAL BLOG
CREATE TABLE public.rooms (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  room_type TEXT NOT NULL,
  dimensions_label TEXT NOT NULL,
  description TEXT NOT NULL,
  cover_image_url TEXT NOT NULL,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE public.room_hotspots (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  room_id UUID NOT NULL REFERENCES public.rooms(id) ON DELETE CASCADE,
  product_id UUID NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  default_variant_id UUID REFERENCES public.product_variants(id) ON DELETE SET NULL,
  x_percent NUMERIC(5,2) NOT NULL CHECK (x_percent >= 0 AND x_percent <= 100),
  y_percent NUMERIC(5,2) NOT NULL CHECK (y_percent >= 0 AND y_percent <= 100),
  note TEXT
);

CREATE TABLE public.blog_posts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  excerpt TEXT NOT NULL,
  content_markdown TEXT NOT NULL,
  cover_image_url TEXT NOT NULL,
  category TEXT NOT NULL,
  author_name TEXT NOT NULL DEFAULT 'Tim Editorial RUMA',
  read_time_minutes INT NOT NULL DEFAULT 5 CHECK (read_time_minutes > 0),
  related_product_ids UUID[] NOT NULL DEFAULT '{}',
  is_published BOOLEAN NOT NULL DEFAULT TRUE,
  published_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_room_hotspots_room ON public.room_hotspots (room_id);
CREATE INDEX idx_blog_posts_published ON public.blog_posts (is_published, published_at DESC);

-- [FIX] RLS & policy untuk rooms, room_hotspots, dan blog_posts (dipindah dari 0002 agar urutan migrasi valid)
ALTER TABLE public.rooms ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.room_hotspots ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.blog_posts ENABLE ROW LEVEL SECURITY;

CREATE POLICY "rooms_public_read" ON public.rooms
  FOR SELECT USING (is_active = TRUE OR public.is_admin());
CREATE POLICY "rooms_admin_write" ON public.rooms
  FOR ALL USING (public.is_admin());

CREATE POLICY "room_hotspots_public_read" ON public.room_hotspots
  FOR SELECT USING (
    EXISTS (SELECT 1 FROM public.rooms r WHERE r.id = room_id AND (r.is_active = TRUE OR public.is_admin()))
  );
CREATE POLICY "room_hotspots_admin_write" ON public.room_hotspots
  FOR ALL USING (public.is_admin());

CREATE POLICY "blog_public_read" ON public.blog_posts
  FOR SELECT USING (is_published = TRUE OR public.is_admin());
CREATE POLICY "blog_admin_write" ON public.blog_posts
  FOR ALL USING (public.is_admin());

GRANT SELECT ON public.rooms, public.room_hotspots, public.blog_posts TO anon, authenticated;
GRANT ALL ON public.rooms, public.room_hotspots, public.blog_posts TO service_role;

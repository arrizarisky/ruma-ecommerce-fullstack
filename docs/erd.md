# Entity Relationship Diagram (ERD) & Skema Database — RUMA E-Commerce

Dokumen ini mencakup seluruh 19 entitas database PostgreSQL (Supabase) untuk RUMA, lengkap dengan kebijakan **Row Level Security (RLS)** dan fungsi **RPC transaksi atomik**.

## 1. Diagram Relasi Entitas Lengkap (Mermaid)

```mermaid
erDiagram
    AUTH_USERS ||--|| PROFILES : "1:1 extends"
    PROFILES ||--o{ USER_ADDRESSES : "has"
    PROFILES ||--o{ WISHLISTS : "saves"
    PROFILES ||--o{ MOODBOARDS : "creates"
    PROFILES ||--o{ CART_ITEMS : "holds"
    PROFILES ||--o{ ORDERS : "places"
    PROFILES ||--o{ REVIEWS : "writes"
    PROFILES ||--o{ WARRANTY_CLAIMS : "submits"

    CATEGORIES ||--o{ PRODUCTS : "groups"
    PRODUCTS ||--o{ PRODUCT_VARIANTS : "has variants"
    PRODUCTS ||--o{ ROOM_HOTSPOTS : "tagged in"
    PRODUCTS ||--o{ WISHLISTS : "in"
    PRODUCTS ||--o{ MOODBOARD_ITEMS : "pinned in"
    PRODUCTS ||--o{ REVIEWS : "receives"

    ROOMS ||--o{ ROOM_HOTSPOTS : "contains pins"
    MOODBOARDS ||--o{ MOODBOARD_ITEMS : "contains"
    PRODUCT_VARIANTS ||--o{ CART_ITEMS : "added to"
    PRODUCT_VARIANTS ||--o{ ORDER_ITEMS : "ordered as"

    ORDERS ||--|| PAYMENTS : "paid via"
    ORDERS ||--o{ SHIPMENTS : "split into 1..N packages"
    ORDERS ||--o{ ORDER_ITEMS : "contains"
    ORDERS ||--o{ WARRANTY_CLAIMS : "has claims"

    SHIPMENTS ||--o{ ORDER_ITEMS : "carries"
    SHIPMENTS ||--o{ SHIPMENT_EVENTS : "logs timeline"
    ORDER_ITEMS ||--o| REVIEWS : "verified purchase"

    PROFILES {
        uuid id PK "FK auth.users"
        text full_name
        text role "customer | admin"
        text phone_encrypted "AES-256-GCM"
        text avatar_url
        timestamptz created_at
    }

    USER_ADDRESSES {
        uuid id PK
        uuid user_id FK
        text label "Kos | Apartemen"
        text recipient_name
        text phone_encrypted "AES-256-GCM"
        text address_encrypted "AES-256-GCM"
        text city_id
        text city_name
        text province_name
        text postal_code
        boolean is_default
    }

    CATEGORIES {
        uuid id PK
        text name
        text slug UK
        text room_type
    }

    PRODUCTS {
        uuid id PK
        uuid category_id FK
        text name
        text slug UK
        text tagline
        text description
        bigint base_price
        bigint original_price
        text room_type
        boolean is_customizable
        boolean is_multifunctional
        boolean assembly_available
        bigint assembly_fee
        text assembly_manual_url
        text ar_model_url
        text[] features
        text[] materials
        jsonb gallery
        jsonb compact_dimensions
        numeric weight_capacity_kg
        text assembly_difficulty
        jsonb assembly_steps
        boolean is_best_seller
        boolean is_space_saver
        boolean is_new
        boolean is_active
    }

    PRODUCT_VARIANTS {
        uuid id PK
        uuid product_id FK
        text sku UK
        text color_name
        text color_hex
        text material_name
        int length_cm "Smart Filter"
        int width_cm "Smart Filter"
        int height_cm "Smart Filter"
        int weight_gram "Cargo Calc"
        bigint price "Server Source of Truth"
        int stock "CHECK >= 0"
        text image_url
    }

    ROOMS {
        uuid id PK
        text name
        text slug UK
        text room_type
        text dimensions_label
        text description
        text cover_image_url
        boolean is_active
    }

    ROOM_HOTSPOTS {
        uuid id PK
        uuid room_id FK
        uuid product_id FK
        uuid default_variant_id FK
        numeric x_percent "0..100"
        numeric y_percent "0..100"
        text note
    }

    BLOG_POSTS {
        uuid id PK
        text slug UK
        text title
        text excerpt
        text content_markdown
        text cover_image_url
        text category
        text author_name
        int read_time_minutes
        uuid[] related_product_ids
        boolean is_published
        timestamptz published_at
    }

    WISHLISTS {
        uuid user_id PK,FK
        uuid product_id PK,FK
        timestamptz created_at
    }

    MOODBOARDS {
        uuid id PK
        uuid user_id FK
        text title
        int room_width_cm
        int room_length_cm
        jsonb canvas_state
    }

    MOODBOARD_ITEMS {
        uuid id PK
        uuid moodboard_id FK
        uuid product_id FK
        uuid variant_id FK
    }

    CART_ITEMS {
        uuid id PK
        uuid user_id FK
        uuid variant_id FK
        int quantity "1..20"
        boolean include_assembly
    }

    ORDERS {
        uuid id PK
        text order_code UK "RUMA-2026-XXXXXX"
        uuid user_id FK
        text status
        bigint subtotal
        bigint assembly_total
        bigint shipping_cost
        bigint grand_total
        text shipping_address_encrypted "AES-256-GCM"
        text shipping_city_name
        text courier_service
        timestamptz created_at
    }

    SHIPMENTS {
        uuid id PK
        uuid order_id FK
        text package_label
        text courier_name
        text tracking_number
        text current_status
        date estimated_delivery
    }

    SHIPMENT_EVENTS {
        uuid id PK
        uuid shipment_id FK
        text status
        text location
        text description
        uuid recorded_by FK
        timestamptz event_time
    }

    ORDER_ITEMS {
        uuid id PK
        uuid order_id FK
        uuid shipment_id FK
        uuid product_id FK
        uuid variant_id FK
        text product_name_snapshot
        text variant_label_snapshot
        bigint unit_price_snapshot
        int quantity
        boolean include_assembly
        bigint assembly_fee_snapshot
    }

    PAYMENTS {
        uuid id PK
        uuid order_id UK,FK
        text midtrans_transaction_id UK
        text snap_token
        text payment_type
        bigint gross_amount
        text transaction_status
        text fraud_status
        boolean signature_verified
        jsonb raw_webhook_payload
        timestamptz paid_at
    }

    REVIEWS {
        uuid id PK
        uuid order_item_id UK,FK
        uuid user_id FK
        uuid product_id FK
        smallint rating "1..5"
        text comment
        text room_size_tag
        text[] media_urls
    }

    WARRANTY_CLAIMS {
        uuid id PK
        uuid order_id FK
        uuid user_id FK
        text claim_type
        text reason
        text unboxing_video_url
        text status
        text admin_notes
    }
```

---

## 2. File Migrasi 1: `supabase/migrations/0001_initial_schema.sql`

```sql
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 1. USERS & ADDRESSES
CREATE TABLE public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL DEFAULT '',
  role TEXT NOT NULL DEFAULT 'customer' CHECK (role IN ('customer', 'admin')),
  phone_encrypted TEXT,
  avatar_url TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE public.user_addresses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  label TEXT NOT NULL DEFAULT 'Utama',
  recipient_name TEXT NOT NULL,
  phone_encrypted TEXT NOT NULL,
  address_encrypted TEXT NOT NULL,
  city_id TEXT NOT NULL,
  city_name TEXT NOT NULL,
  province_name TEXT NOT NULL,
  postal_code TEXT NOT NULL,
  is_default BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. CATALOG, CUSTOMIZATION & DIMENSIONS
CREATE TABLE public.categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  room_type TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE public.products (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  category_id UUID NOT NULL REFERENCES public.categories(id) ON DELETE RESTRICT,
  name TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  description TEXT NOT NULL,
  base_price BIGINT NOT NULL CHECK (base_price >= 0),
  is_customizable BOOLEAN NOT NULL DEFAULT FALSE,
  is_multifunctional BOOLEAN NOT NULL DEFAULT TRUE,
  assembly_available BOOLEAN NOT NULL DEFAULT TRUE,
  assembly_fee BIGINT NOT NULL DEFAULT 0 CHECK (assembly_fee >= 0),
  assembly_manual_url TEXT,
  ar_model_url TEXT,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE public.product_variants (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id UUID NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  sku TEXT NOT NULL UNIQUE,
  color_name TEXT NOT NULL,
  color_hex TEXT NOT NULL,
  material_name TEXT NOT NULL,
  length_cm INT NOT NULL CHECK (length_cm > 0),
  width_cm INT NOT NULL CHECK (width_cm > 0),
  height_cm INT NOT NULL CHECK (height_cm > 0),
  weight_gram INT NOT NULL CHECK (weight_gram > 0),
  price BIGINT NOT NULL CHECK (price > 0),
  stock INT NOT NULL DEFAULT 0 CHECK (stock >= 0),
  image_url TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_variants_dimensions ON public.product_variants (length_cm, width_cm, height_cm);
CREATE INDEX idx_variants_product_id ON public.product_variants (product_id);

-- 3. WISHLIST, MOODBOARD & CART
CREATE TABLE public.wishlists (
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  product_id UUID NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (user_id, product_id)
);

CREATE TABLE public.moodboards (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  room_width_cm INT CHECK (room_width_cm > 0),
  room_length_cm INT CHECK (room_length_cm > 0),
  canvas_state JSONB NOT NULL DEFAULT '[]'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE public.moodboard_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  moodboard_id UUID NOT NULL REFERENCES public.moodboards(id) ON DELETE CASCADE,
  product_id UUID NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  variant_id UUID REFERENCES public.product_variants(id) ON DELETE SET NULL,
  added_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE public.cart_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  variant_id UUID NOT NULL REFERENCES public.product_variants(id) ON DELETE CASCADE,
  quantity INT NOT NULL CHECK (quantity >= 1 AND quantity <= 20),
  include_assembly BOOLEAN NOT NULL DEFAULT FALSE,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (user_id, variant_id)
);

-- 4. ORDERS, SHIPMENTS & PAYMENTS
CREATE TABLE public.orders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_code TEXT NOT NULL UNIQUE,
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE RESTRICT,
  status TEXT NOT NULL DEFAULT 'pending_payment' CHECK (status IN (
    'pending_payment', 'paid', 'processing', 'partially_shipped',
    'shipped', 'delivered', 'completed', 'cancelled', 'refunded'
  )),
  subtotal BIGINT NOT NULL CHECK (subtotal >= 0),
  assembly_total BIGINT NOT NULL DEFAULT 0 CHECK (assembly_total >= 0),
  shipping_cost BIGINT NOT NULL DEFAULT 0 CHECK (shipping_cost >= 0),
  grand_total BIGINT NOT NULL CHECK (grand_total >= 0),
  shipping_address_encrypted TEXT NOT NULL,
  shipping_city_name TEXT NOT NULL,
  courier_service TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE public.shipments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id UUID NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
  package_label TEXT NOT NULL,
  courier_name TEXT NOT NULL,
  tracking_number TEXT NOT NULL,
  current_status TEXT NOT NULL DEFAULT 'packed' CHECK (current_status IN (
    'packed', 'picked_up', 'in_transit', 'out_for_delivery', 'delivered'
  )),
  estimated_delivery DATE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE public.shipment_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  shipment_id UUID NOT NULL REFERENCES public.shipments(id) ON DELETE CASCADE,
  status TEXT NOT NULL,
  location TEXT NOT NULL,
  description TEXT NOT NULL,
  recorded_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  event_time TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE public.order_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id UUID NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
  shipment_id UUID REFERENCES public.shipments(id) ON DELETE SET NULL,
  product_id UUID NOT NULL REFERENCES public.products(id) ON DELETE RESTRICT,
  variant_id UUID NOT NULL REFERENCES public.product_variants(id) ON DELETE RESTRICT,
  product_name_snapshot TEXT NOT NULL,
  variant_label_snapshot TEXT NOT NULL,
  unit_price_snapshot BIGINT NOT NULL CHECK (unit_price_snapshot > 0),
  quantity INT NOT NULL CHECK (quantity > 0),
  include_assembly BOOLEAN NOT NULL DEFAULT FALSE,
  assembly_fee_snapshot BIGINT NOT NULL DEFAULT 0 CHECK (assembly_fee_snapshot >= 0)
);

CREATE TABLE public.payments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id UUID NOT NULL UNIQUE REFERENCES public.orders(id) ON DELETE CASCADE,
  midtrans_transaction_id TEXT UNIQUE,
  snap_token TEXT,
  snap_redirect_url TEXT,
  payment_type TEXT,
  gross_amount BIGINT NOT NULL CHECK (gross_amount > 0),
  transaction_status TEXT NOT NULL DEFAULT 'pending',
  fraud_status TEXT,
  signature_verified BOOLEAN NOT NULL DEFAULT FALSE,
  raw_webhook_payload JSONB,
  paid_at TIMESTAMPTZ,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_orders_user_status ON public.orders (user_id, status);
CREATE INDEX idx_shipments_order_id ON public.shipments (order_id);
CREATE INDEX idx_shipment_events_time ON public.shipment_events (shipment_id, event_time DESC);

-- 5. VERIFIED REVIEWS & WARRANTY CLAIMS
CREATE TABLE public.reviews (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_item_id UUID NOT NULL UNIQUE REFERENCES public.order_items(id) ON DELETE RESTRICT,
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  product_id UUID NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  rating SMALLINT NOT NULL CHECK (rating BETWEEN 1 AND 5),
  comment TEXT NOT NULL,
  room_size_tag TEXT,
  media_urls TEXT[] NOT NULL DEFAULT '{}',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE public.warranty_claims (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id UUID NOT NULL REFERENCES public.orders(id) ON DELETE RESTRICT,
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  claim_type TEXT NOT NULL CHECK (claim_type IN (
    'partial_refund', 'sparepart_replacement', 'full_return'
  )),
  reason TEXT NOT NULL,
  unboxing_video_url TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'submitted' CHECK (status IN (
    'submitted', 'under_review', 'approved', 'rejected', 'resolved'
  )),
  admin_notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
```

---

## 3. File Migrasi 4: `supabase/migrations/0004_rooms_and_blog.sql`

> **Urutan Eksekusi:** Seluruh file migrasi di `supabase/migrations/` dijalankan berurutan sesuai prefiks numerik (`0001` → `0002` → `0003` → `0004` → `0005`). Oleh karena itu, `ENABLE ROW LEVEL SECURITY` dan policy untuk `rooms`, `room_hotspots`, dan `blog_posts` ditempatkan di `0004`.

```sql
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

-- [FIX] RLS & policy untuk rooms, room_hotspots, dan blog_posts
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
```

---

## 4. File Migrasi 2: `supabase/migrations/0002_rls_policies.sql`

```sql
-- Helper cek role admin (SECURITY DEFINER agar bebas rekursi RLS)
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = auth.uid() AND role = 'admin'
  );
$$;

-- [FIX] Helper ambil role user aktif (SECURITY DEFINER agar policy profiles bebas rekursi)
CREATE OR REPLACE FUNCTION public.current_user_role()
RETURNS TEXT
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT role FROM public.profiles WHERE id = auth.uid();
$$;

-- Aktifkan RLS pada seluruh 16 tabel dari 0001_initial_schema.sql
-- [FIX] RLS untuk rooms, room_hotspots, dan blog_posts dipindah ke 0004_rooms_and_blog.sql
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_addresses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.product_variants ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.wishlists ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.moodboards ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.moodboard_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.cart_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.shipments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.shipment_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.warranty_claims ENABLE ROW LEVEL SECURITY;

-- PROFILES (User tidak boleh mengubah role sendiri)
CREATE POLICY "profiles_select_own_or_admin" ON public.profiles
  FOR SELECT USING (auth.uid() = id OR public.is_admin());

-- [FIX] Hindari rekursi RLS dengan memanggil public.current_user_role()
CREATE POLICY "profiles_update_own_no_role_escalation" ON public.profiles
  FOR UPDATE USING (auth.uid() = id)
  WITH CHECK (
    auth.uid() = id
    AND role = public.current_user_role()
  );

-- [FIX] Batasi kolom UPDATE pada profiles agar role tidak dapat disentuh client
REVOKE UPDATE ON public.profiles FROM anon, authenticated;
GRANT UPDATE (full_name, phone_encrypted, avatar_url, updated_at) ON public.profiles TO authenticated;

-- USER ADDRESSES, WISHLISTS, MOODBOARDS, CART (Hanya pemilik)
CREATE POLICY "addresses_owner_all" ON public.user_addresses
  FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

CREATE POLICY "wishlists_owner_all" ON public.wishlists
  FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

CREATE POLICY "moodboards_owner_all" ON public.moodboards
  FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

CREATE POLICY "moodboard_items_owner_all" ON public.moodboard_items
  FOR ALL USING (
    EXISTS (SELECT 1 FROM public.moodboards m WHERE m.id = moodboard_id AND m.user_id = auth.uid())
  )
  WITH CHECK (
    EXISTS (SELECT 1 FROM public.moodboards m WHERE m.id = moodboard_id AND m.user_id = auth.uid())
  );

CREATE POLICY "cart_owner_all" ON public.cart_items
  FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- CATALOG (Publik baca, Admin tulis)
CREATE POLICY "categories_public_read" ON public.categories FOR SELECT USING (TRUE);
CREATE POLICY "categories_admin_write" ON public.categories FOR ALL USING (public.is_admin());

CREATE POLICY "products_public_read" ON public.products FOR SELECT USING (is_active = TRUE OR public.is_admin());
CREATE POLICY "products_admin_write" ON public.products FOR ALL USING (public.is_admin());

CREATE POLICY "variants_public_read" ON public.product_variants FOR SELECT USING (
  EXISTS (SELECT 1 FROM public.products p WHERE p.id = product_id AND (p.is_active = TRUE OR public.is_admin()))
);
CREATE POLICY "variants_admin_write" ON public.product_variants FOR ALL USING (public.is_admin());

-- ORDERS, ITEMS, SHIPMENTS & PAYMENTS (Mutasi diblokir dari client; hanya via Server/Admin)
CREATE POLICY "orders_owner_or_admin_read" ON public.orders
  FOR SELECT USING (auth.uid() = user_id OR public.is_admin());

CREATE POLICY "order_items_owner_or_admin_read" ON public.order_items
  FOR SELECT USING (
    EXISTS (SELECT 1 FROM public.orders o WHERE o.id = order_id AND (o.user_id = auth.uid() OR public.is_admin()))
  );

CREATE POLICY "shipments_owner_or_admin_read" ON public.shipments
  FOR SELECT USING (
    EXISTS (SELECT 1 FROM public.orders o WHERE o.id = order_id AND (o.user_id = auth.uid() OR public.is_admin()))
  );

CREATE POLICY "shipment_events_owner_or_admin_read" ON public.shipment_events
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.shipments s
      JOIN public.orders o ON o.id = s.order_id
      WHERE s.id = shipment_id AND (o.user_id = auth.uid() OR public.is_admin())
    )
  );

CREATE POLICY "payments_owner_or_admin_read" ON public.payments
  FOR SELECT USING (
    EXISTS (SELECT 1 FROM public.orders o WHERE o.id = order_id AND (o.user_id = auth.uid() OR public.is_admin()))
  );

-- REVIEWS (Publik baca, insert khusus pemilik order_item berstatus delivered/completed)
CREATE POLICY "reviews_public_read" ON public.reviews FOR SELECT USING (TRUE);

CREATE POLICY "reviews_verified_insert" ON public.reviews
  FOR INSERT WITH CHECK (
    auth.uid() = user_id
    AND EXISTS (
      SELECT 1 FROM public.order_items oi
      JOIN public.orders o ON o.id = oi.order_id
      WHERE oi.id = order_item_id
        AND o.user_id = auth.uid()
        AND o.status IN ('delivered', 'completed')
    )
  );

-- WARRANTY CLAIMS (Pemilik baca & buat pada order miliknya; Admin update status)
CREATE POLICY "claims_owner_or_admin_read" ON public.warranty_claims
  FOR SELECT USING (auth.uid() = user_id OR public.is_admin());

CREATE POLICY "claims_owner_insert" ON public.warranty_claims
  FOR INSERT WITH CHECK (
    auth.uid() = user_id
    AND EXISTS (SELECT 1 FROM public.orders o WHERE o.id = order_id AND o.user_id = auth.uid())
  );

CREATE POLICY "claims_admin_update" ON public.warranty_claims
  FOR UPDATE USING (public.is_admin());

-- [FIX] GRANT eksplisit agar tidak bergantung pada default exposure proyek Supabase
GRANT USAGE ON SCHEMA public TO anon, authenticated, service_role;

GRANT SELECT ON public.categories, public.products, public.product_variants, public.reviews
  TO anon, authenticated;

GRANT SELECT ON public.profiles, public.orders, public.order_items, public.shipments, public.shipment_events, public.payments
  TO authenticated;

GRANT SELECT, INSERT, UPDATE, DELETE ON public.user_addresses, public.wishlists, public.moodboards, public.moodboard_items, public.cart_items
  TO authenticated;

GRANT INSERT ON public.reviews, public.warranty_claims TO authenticated;
GRANT SELECT, UPDATE ON public.warranty_claims TO authenticated;

GRANT ALL ON ALL TABLES IN SCHEMA public TO service_role;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO service_role;
```

---

## 5. File Migrasi 3: `supabase/migrations/0003_atomic_checkout_rpc.sql`

```sql
-- 1. Trigger Auto-Create Profile saat User Baru Mendaftar di Supabase Auth
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name, role)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data ->> 'full_name', split_part(NEW.email, '@', 1)),
    'customer'
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- 2. RPC Checkout Atomik (Lock Baris, Cek & Potong Stok, Hitung Harga Murni di DB)
CREATE OR REPLACE FUNCTION public.create_order_atomic(
  p_user_id UUID,
  p_order_code TEXT,
  p_shipping_cost BIGINT,
  p_shipping_address_encrypted TEXT,
  p_shipping_city_name TEXT,
  p_courier_service TEXT,
  p_items JSONB -- Array: [{"variant_id": "uuid", "quantity": 1, "include_assembly": false}]
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_order_id UUID;
  v_subtotal BIGINT := 0;
  v_assembly_total BIGINT := 0;
  v_grand_total BIGINT := 0;
  v_item JSONB;
  v_variant RECORD;
  v_qty INT;
  v_inc_assembly BOOLEAN;
  v_item_assembly_fee BIGINT;
BEGIN
  -- [FIX] Guard identitas & validasi ongkir
  IF COALESCE(auth.role(), '') <> 'service_role' AND auth.uid() IS DISTINCT FROM p_user_id THEN
    RAISE EXCEPTION 'Unauthorized';
  END IF;

  IF p_shipping_cost IS NULL OR p_shipping_cost < 0 THEN
    RAISE EXCEPTION 'Ongkir tidak valid';
  END IF;

  IF p_items IS NULL OR jsonb_array_length(p_items) = 0 THEN
    RAISE EXCEPTION 'Keranjang kosong';
  END IF;

  -- Buat header order sementara (nilai total diperbarui setelah loop terverifikasi)
  INSERT INTO public.orders (
    order_code, user_id, status, subtotal, assembly_total, shipping_cost,
    grand_total, shipping_address_encrypted, shipping_city_name, courier_service
  ) VALUES (
    p_order_code, p_user_id, 'pending_payment', 0, 0, p_shipping_cost,
    0, p_shipping_address_encrypted, p_shipping_city_name, p_courier_service
  ) RETURNING id INTO v_order_id;

  -- Iterasi item secara terurut berdasarkan variant_id untuk mencegah deadlock
  FOR v_item IN
    SELECT value FROM jsonb_array_elements(p_items) AS value
    ORDER BY (value ->> 'variant_id')
  LOOP
    v_qty := (v_item ->> 'quantity')::INT;
    v_inc_assembly := COALESCE((v_item ->> 'include_assembly')::BOOLEAN, FALSE);

    IF v_qty < 1 OR v_qty > 20 THEN
      RAISE EXCEPTION 'Kuantitas tidak valid';
    END IF;

    -- Kunci baris varian secara eksklusif
    SELECT
      pv.id, pv.product_id, pv.price, pv.stock, pv.color_name, pv.material_name,
      p.name AS product_name, p.assembly_available, p.assembly_fee, p.is_active
    INTO v_variant
    FROM public.product_variants pv
    JOIN public.products p ON p.id = pv.product_id
    WHERE pv.id = (v_item ->> 'variant_id')::UUID
    FOR UPDATE OF pv;

    IF NOT FOUND OR v_variant.is_active = FALSE THEN
      RAISE EXCEPTION 'Produk atau varian tidak tersedia';
    END IF;

    IF v_variant.stock < v_qty THEN
      RAISE EXCEPTION 'Stok tidak mencukupi untuk %', v_variant.product_name;
    END IF;

    -- Potong stok atomik
    UPDATE public.product_variants
    SET stock = stock - v_qty
    WHERE id = v_variant.id;

    v_item_assembly_fee := CASE
      WHEN v_inc_assembly AND v_variant.assembly_available THEN v_variant.assembly_fee
      ELSE 0
    END;

    v_subtotal := v_subtotal + (v_variant.price * v_qty);
    v_assembly_total := v_assembly_total + (v_item_assembly_fee * v_qty);

    INSERT INTO public.order_items (
      order_id, product_id, variant_id,
      product_name_snapshot, variant_label_snapshot,
      unit_price_snapshot, quantity, include_assembly, assembly_fee_snapshot
    ) VALUES (
      v_order_id, v_variant.product_id, v_variant.id,
      v_variant.product_name, v_variant.color_name || ' / ' || v_variant.material_name,
      v_variant.price, v_qty, (v_item_assembly_fee > 0), v_item_assembly_fee
    );
  END LOOP;

  v_grand_total := v_subtotal + v_assembly_total + p_shipping_cost;

  UPDATE public.orders
  SET subtotal = v_subtotal,
      assembly_total = v_assembly_total,
      grand_total = v_grand_total,
      updated_at = NOW()
  WHERE id = v_order_id;

  INSERT INTO public.payments (order_id, gross_amount, transaction_status)
  VALUES (v_order_id, v_grand_total, 'pending');

  -- Bersihkan keranjang user setelah order tercipta
  DELETE FROM public.cart_items WHERE user_id = p_user_id;

  RETURN jsonb_build_object(
    'order_id', v_order_id,
    'order_code', p_order_code,
    'subtotal', v_subtotal,
    'assembly_total', v_assembly_total,
    'shipping_cost', p_shipping_cost,
    'grand_total', v_grand_total
  );
END;
$$;

-- 3. RPC Pengembalian Stok Atomik (Dipanggil saat Webhook Midtrans expire/cancel/deny)
CREATE OR REPLACE FUNCTION public.restore_order_stock_atomic(p_order_id UUID)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_status TEXT;
  v_row RECORD;
BEGIN
  SELECT status INTO v_status FROM public.orders WHERE id = p_order_id FOR UPDATE;

  -- [FIX] Hanya kembalikan stok jika status masih pending_payment (cegah restock pada paid/shipped)
  IF NOT FOUND OR v_status <> 'pending_payment' THEN
    RETURN;
  END IF;

  FOR v_row IN
    SELECT variant_id, quantity FROM public.order_items WHERE order_id = p_order_id
  LOOP
    UPDATE public.product_variants
    SET stock = stock + v_row.quantity
    WHERE id = v_row.variant_id;
  END LOOP;

  UPDATE public.orders
  SET status = 'cancelled', updated_at = NOW()
  WHERE id = p_order_id;
END;
$$;

-- [FIX] Batasi EXECUTE fungsi SECURITY DEFINER hanya untuk service_role
REVOKE EXECUTE ON FUNCTION public.create_order_atomic(UUID, TEXT, BIGINT, TEXT, TEXT, TEXT, JSONB) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.create_order_atomic(UUID, TEXT, BIGINT, TEXT, TEXT, TEXT, JSONB) TO service_role;

REVOKE EXECUTE ON FUNCTION public.restore_order_stock_atomic(UUID) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.restore_order_stock_atomic(UUID) TO service_role;

REVOKE EXECUTE ON FUNCTION public.handle_new_user() FROM PUBLIC, anon, authenticated;
```

---

## 6. File Migrasi 5: `supabase/migrations/0005_product_presentation.sql`

```sql
-- Kolom presentasi katalog dari prototipe legacy-ui/src/data/products.ts
ALTER TABLE public.products
  ADD COLUMN IF NOT EXISTS tagline TEXT,
  ADD COLUMN IF NOT EXISTS original_price BIGINT CHECK (original_price IS NULL OR original_price >= 0),
  ADD COLUMN IF NOT EXISTS room_type TEXT,
  ADD COLUMN IF NOT EXISTS features TEXT[] NOT NULL DEFAULT '{}',
  ADD COLUMN IF NOT EXISTS materials TEXT[] NOT NULL DEFAULT '{}',
  ADD COLUMN IF NOT EXISTS gallery JSONB NOT NULL DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS compact_dimensions JSONB,
  ADD COLUMN IF NOT EXISTS weight_capacity_kg NUMERIC(6,1),
  ADD COLUMN IF NOT EXISTS assembly_difficulty TEXT,
  ADD COLUMN IF NOT EXISTS assembly_steps JSONB NOT NULL DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS is_best_seller BOOLEAN NOT NULL DEFAULT FALSE,
  ADD COLUMN IF NOT EXISTS is_space_saver BOOLEAN NOT NULL DEFAULT FALSE,
  ADD COLUMN IF NOT EXISTS is_new BOOLEAN NOT NULL DEFAULT FALSE;
```
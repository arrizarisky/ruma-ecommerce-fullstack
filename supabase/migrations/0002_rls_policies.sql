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

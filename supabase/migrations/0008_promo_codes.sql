-- 8. PROMO CODES, ORDER DISCOUNTS, RUMA25 SEED & ATOMIC RPC UPDATES

-- 1. Tabel public.promo_codes
CREATE TABLE IF NOT EXISTS public.promo_codes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code TEXT NOT NULL UNIQUE
    CHECK (
      code = UPPER(BTRIM(code))
      AND code !~ '\s'
      AND char_length(code) BETWEEN 1 AND 32
    ),
  title TEXT NOT NULL,
  description TEXT,
  discount_type TEXT NOT NULL CHECK (discount_type IN ('percentage', 'fixed')),
  discount_value INTEGER NOT NULL CHECK (discount_value > 0),
  max_discount_amount INTEGER NULL
    CHECK (max_discount_amount IS NULL OR max_discount_amount > 0),
  min_purchase_amount INTEGER NOT NULL DEFAULT 0
    CHECK (min_purchase_amount >= 0),
  usage_limit INTEGER NULL CHECK (usage_limit IS NULL OR usage_limit > 0),
  used_count INTEGER NOT NULL DEFAULT 0 CHECK (used_count >= 0),
  per_user_limit INTEGER NOT NULL DEFAULT 1 CHECK (per_user_limit >= 1),
  new_user_only BOOLEAN NOT NULL DEFAULT FALSE,
  starts_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  expires_at TIMESTAMPTZ NULL,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT promo_codes_discount_value_range_check CHECK (
    (discount_type = 'percentage' AND discount_value BETWEEN 1 AND 100)
    OR (discount_type = 'fixed' AND discount_value > 0)
  ),
  CONSTRAINT promo_codes_window_check CHECK (
    expires_at IS NULL OR expires_at >= starts_at
  )
);

CREATE INDEX IF NOT EXISTS idx_promo_codes_active_window
  ON public.promo_codes (is_active, starts_at, expires_at);

CREATE OR REPLACE FUNCTION public.touch_promo_codes_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at := NOW();
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_promo_codes_updated_at ON public.promo_codes;
CREATE TRIGGER trg_promo_codes_updated_at
  BEFORE UPDATE ON public.promo_codes
  FOR EACH ROW EXECUTE FUNCTION public.touch_promo_codes_updated_at();

-- 2. Kolom Promo pada public.orders (Idempoten)
ALTER TABLE public.orders
  ADD COLUMN IF NOT EXISTS promo_code TEXT NULL,
  ADD COLUMN IF NOT EXISTS discount_amount INTEGER NOT NULL DEFAULT 0;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conrelid = 'public.orders'::regclass
      AND conname = 'orders_discount_amount_check'
  ) THEN
    ALTER TABLE public.orders
      ADD CONSTRAINT orders_discount_amount_check CHECK (discount_amount >= 0);
  END IF;
END $$;

CREATE INDEX IF NOT EXISTS idx_orders_user_promo_status
  ON public.orders (user_id, promo_code, status)
  WHERE promo_code IS NOT NULL;

-- 3. RLS & Grants pada public.promo_codes
ALTER TABLE public.promo_codes ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "promo_codes_authenticated_select_active" ON public.promo_codes;
CREATE POLICY "promo_codes_authenticated_select_active"
  ON public.promo_codes
  FOR SELECT
  TO authenticated
  USING (is_active = TRUE OR public.is_admin());

DROP POLICY IF EXISTS "promo_codes_admin_all" ON public.promo_codes;
CREATE POLICY "promo_codes_admin_all"
  ON public.promo_codes
  FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

GRANT SELECT, INSERT, UPDATE, DELETE ON public.promo_codes TO authenticated;
GRANT ALL ON public.promo_codes TO service_role;

-- 4. Seed Bawaan Voucher Pengguna Baru RUMA25 (Idempoten)
INSERT INTO public.promo_codes (
  code,
  title,
  description,
  discount_type,
  discount_value,
  max_discount_amount,
  min_purchase_amount,
  usage_limit,
  per_user_limit,
  new_user_only,
  is_active
) VALUES (
  'RUMA25',
  'Diskon Pengguna Baru 25%',
  'Potongan 25% khusus pesanan pertama dalam 30 hari sejak pendaftaran akun.',
  'percentage',
  25,
  NULL,
  0,
  NULL,
  1,
  TRUE,
  TRUE
)
ON CONFLICT (code) DO NOTHING;

-- 5. Pembaruan RPC Checkout Atomik (Mendukung Promo & Validasi Kuota Atomik)
DROP FUNCTION IF EXISTS public.create_order_atomic(
  UUID, TEXT, BIGINT, TEXT, TEXT, TEXT, JSONB
);

CREATE OR REPLACE FUNCTION public.create_order_atomic(
  p_user_id UUID,
  p_order_code TEXT,
  p_shipping_cost BIGINT,
  p_shipping_address_encrypted TEXT,
  p_shipping_city_name TEXT,
  p_courier_service TEXT,
  p_items JSONB,
  p_promo_code TEXT DEFAULT NULL,
  p_discount_amount INTEGER DEFAULT 0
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
  v_promo_code TEXT := NULLIF(UPPER(BTRIM(COALESCE(p_promo_code, ''))), '');
  v_promo RECORD;
  v_discount_amount INTEGER := 0;
  v_computed_discount BIGINT := 0;
  v_user_created_at TIMESTAMPTZ;
  v_active_order_count INTEGER := 0;
  v_user_promo_use_count INTEGER := 0;
BEGIN
  IF COALESCE(auth.role(), '') <> 'service_role' AND auth.uid() IS DISTINCT FROM p_user_id THEN
    RAISE EXCEPTION 'Unauthorized';
  END IF;

  IF p_shipping_cost IS NULL OR p_shipping_cost < 0 THEN
    RAISE EXCEPTION 'Ongkir tidak valid';
  END IF;

  IF p_items IS NULL OR jsonb_array_length(p_items) = 0 THEN
    RAISE EXCEPTION 'Keranjang kosong';
  END IF;

  -- Kunci profil user untuk serialisasi pemeriksaan promo per-akun / pesanan pertama
  PERFORM 1 FROM public.profiles WHERE id = p_user_id FOR UPDATE;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Profil pengguna tidak ditemukan';
  END IF;

  INSERT INTO public.orders (
    order_code, user_id, status, subtotal, assembly_total, shipping_cost,
    promo_code, discount_amount, grand_total,
    shipping_address_encrypted, shipping_city_name, courier_service
  ) VALUES (
    p_order_code, p_user_id, 'pending_payment', 0, 0, p_shipping_cost,
    NULL, 0, 0,
    p_shipping_address_encrypted, p_shipping_city_name, p_courier_service
  ) RETURNING id INTO v_order_id;

  FOR v_item IN
    SELECT value FROM jsonb_array_elements(p_items) AS value
    ORDER BY (value ->> 'variant_id')
  LOOP
    v_qty := (v_item ->> 'quantity')::INT;
    v_inc_assembly := COALESCE((v_item ->> 'include_assembly')::BOOLEAN, FALSE);

    IF v_qty < 1 OR v_qty > 20 THEN
      RAISE EXCEPTION 'Kuantitas tidak valid';
    END IF;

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

  IF v_promo_code IS NOT NULL THEN
    SELECT *
    INTO v_promo
    FROM public.promo_codes
    WHERE code = v_promo_code
    FOR UPDATE;

    IF NOT FOUND OR v_promo.is_active = FALSE THEN
      RAISE EXCEPTION 'Kode promo tidak ditemukan atau sudah tidak aktif';
    END IF;

    IF v_promo.starts_at > NOW() THEN
      RAISE EXCEPTION 'Kode promo belum memasuki masa berlaku';
    END IF;

    IF v_promo.expires_at IS NOT NULL AND v_promo.expires_at <= NOW() THEN
      RAISE EXCEPTION 'Masa berlaku kode promo telah berakhir';
    END IF;

    IF v_subtotal < v_promo.min_purchase_amount THEN
      RAISE EXCEPTION 'Minimal belanja produk untuk kode promo ini belum terpenuhi';
    END IF;

    IF v_promo.usage_limit IS NOT NULL AND v_promo.used_count >= v_promo.usage_limit THEN
      RAISE EXCEPTION 'Kuota penggunaan kode promo telah habis';
    END IF;

    IF v_promo.new_user_only = TRUE THEN
      SELECT COALESCE(
        (SELECT u.created_at FROM auth.users u WHERE u.id = p_user_id),
        (SELECT pr.created_at FROM public.profiles pr WHERE pr.id = p_user_id)
      )
      INTO v_user_created_at;

      IF v_user_created_at IS NULL OR v_user_created_at < (NOW() - INTERVAL '30 days') THEN
        RAISE EXCEPTION 'Kode promo ini hanya berlaku untuk akun baru (maksimal 30 hari sejak pendaftaran)';
      END IF;

      SELECT COUNT(*)::INTEGER
      INTO v_active_order_count
      FROM public.orders
      WHERE user_id = p_user_id
        AND id <> v_order_id
        AND status NOT IN ('cancelled', 'refunded');

      IF v_active_order_count > 0 THEN
        RAISE EXCEPTION 'Kode promo ini hanya berlaku untuk pesanan pertama Anda';
      END IF;
    END IF;

    SELECT COUNT(*)::INTEGER
    INTO v_user_promo_use_count
    FROM public.orders
    WHERE user_id = p_user_id
      AND id <> v_order_id
      AND promo_code = v_promo.code
      AND status NOT IN ('cancelled', 'refunded');

    IF v_user_promo_use_count >= v_promo.per_user_limit THEN
      RAISE EXCEPTION 'Batas pemakaian kode promo untuk akun Anda sudah tercapai';
    END IF;

    IF v_promo.discount_type = 'percentage' THEN
      v_computed_discount := FLOOR((v_subtotal::NUMERIC * v_promo.discount_value::NUMERIC) / 100)::BIGINT;
      IF v_promo.max_discount_amount IS NOT NULL AND v_computed_discount > v_promo.max_discount_amount THEN
        v_computed_discount := v_promo.max_discount_amount;
      END IF;
    ELSE
      v_computed_discount := LEAST(v_promo.discount_value::BIGINT, v_subtotal);
    END IF;

    v_computed_discount := GREATEST(0, LEAST(v_computed_discount, v_subtotal));
    v_discount_amount := v_computed_discount::INTEGER;

    UPDATE public.promo_codes
    SET used_count = used_count + 1,
        updated_at = NOW()
    WHERE id = v_promo.id;
  ELSE
    v_discount_amount := 0;
  END IF;

  v_grand_total := GREATEST(0, v_subtotal + v_assembly_total + p_shipping_cost - v_discount_amount);

  IF v_grand_total <= 0 THEN
    RAISE EXCEPTION 'Total tagihan akhir tidak valid untuk pembayaran';
  END IF;

  UPDATE public.orders
  SET subtotal = v_subtotal,
      assembly_total = v_assembly_total,
      promo_code = v_promo_code,
      discount_amount = v_discount_amount,
      grand_total = v_grand_total,
      updated_at = NOW()
  WHERE id = v_order_id;

  INSERT INTO public.payments (order_id, gross_amount, transaction_status)
  VALUES (v_order_id, v_grand_total, 'pending');

  DELETE FROM public.cart_items WHERE user_id = p_user_id;

  RETURN jsonb_build_object(
    'order_id', v_order_id,
    'order_code', p_order_code,
    'subtotal', v_subtotal,
    'assembly_total', v_assembly_total,
    'shipping_cost', p_shipping_cost,
    'promo_code', v_promo_code,
    'discount_amount', v_discount_amount,
    'grand_total', v_grand_total
  );
END;
$$;

-- 6. Pembaruan RPC Pengembalian Stok & Kuota Promo Atomik
CREATE OR REPLACE FUNCTION public.restore_order_stock_atomic(p_order_id UUID)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_status TEXT;
  v_promo_code TEXT;
  v_row RECORD;
BEGIN
  SELECT status, promo_code INTO v_status, v_promo_code
  FROM public.orders
  WHERE id = p_order_id
  FOR UPDATE;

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

  IF v_promo_code IS NOT NULL THEN
    UPDATE public.promo_codes
    SET used_count = GREATEST(0, used_count - 1),
        updated_at = NOW()
    WHERE code = v_promo_code;
  END IF;

  UPDATE public.orders
  SET status = 'cancelled', updated_at = NOW()
  WHERE id = p_order_id;
END;
$$;

REVOKE EXECUTE ON FUNCTION public.create_order_atomic(
  UUID, TEXT, BIGINT, TEXT, TEXT, TEXT, JSONB, TEXT, INTEGER
) FROM PUBLIC, anon, authenticated;

GRANT EXECUTE ON FUNCTION public.create_order_atomic(
  UUID, TEXT, BIGINT, TEXT, TEXT, TEXT, JSONB, TEXT, INTEGER
) TO service_role;

REVOKE EXECUTE ON FUNCTION public.restore_order_stock_atomic(UUID)
  FROM PUBLIC, anon, authenticated;

GRANT EXECUTE ON FUNCTION public.restore_order_stock_atomic(UUID)
  TO service_role;

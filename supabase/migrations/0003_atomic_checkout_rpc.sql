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

-- ============================================================================
-- RUMA E-Commerce — Gate 1 RLS, Privilege & Atomic RPC Verification Test
-- Dijalankan di Supabase Cloud lewat psql:
--   psql "<CONNECTION_STRING>" -v ON_ERROR_STOP=1 -f supabase/tests/rls_test.sql
-- Seluruh mutasi uji dibungkus BEGIN ... ROLLBACK agar database tetap bersih.
-- ============================================================================

BEGIN;

-- 1. Pastikan seluruh 19 tabel public memiliki RLS aktif
DO $$
DECLARE
  v_missing TEXT;
  v_count INT;
BEGIN
  SELECT COUNT(*), STRING_AGG(c.relname, ', ')
  INTO v_count, v_missing
  FROM pg_class c
  JOIN pg_namespace n ON n.oid = c.relnamespace
  WHERE n.nspname = 'public'
    AND c.relkind = 'r'
    AND c.relrowsecurity = FALSE;

  IF v_count > 0 THEN
    RAISE EXCEPTION 'FAIL: Tabel tanpa RLS aktif: %', v_missing;
  END IF;

  SELECT COUNT(*) INTO v_count
  FROM pg_class c
  JOIN pg_namespace n ON n.oid = c.relnamespace
  WHERE n.nspname = 'public' AND c.relkind = 'r';

  IF v_count < 19 THEN
    RAISE EXCEPTION 'FAIL: Jumlah tabel public kurang dari 19 (ditemukan %)', v_count;
  END IF;
END $$;

-- 2-12. Pengujian Trigger, Anon, Cross-User IDOR, Privilege Escalation, Atomic RPC & Admin
DO $$
DECLARE
  v_user_a UUID := '11111111-1111-4111-8111-111111111111';
  v_user_b UUID := '22222222-2222-4222-8222-222222222222';
  v_admin  UUID := '33333333-3333-4333-8333-333333333333';
  v_variant_oak UUID;
  v_variant_walnut UUID;
  v_oak_price BIGINT;
  v_order_res JSONB;
  v_order_id UUID;
  v_count INT;
  v_stock INT;
  v_status TEXT;
  v_role TEXT;
  v_blocked BOOLEAN;
BEGIN
  -- 2. Insert 3 user uji ke auth.users -> trigger membuat 3 profiles ber-role customer
  INSERT INTO auth.users (
    id, instance_id, aud, role, email, encrypted_password,
    email_confirmed_at, raw_app_meta_data, raw_user_meta_data, created_at, updated_at
  ) VALUES
    (v_user_a, '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'rls-a@ruma.test', 'x', NOW(), '{}'::jsonb, '{"full_name":"User A"}'::jsonb, NOW(), NOW()),
    (v_user_b, '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'rls-b@ruma.test', 'x', NOW(), '{}'::jsonb, '{"full_name":"User B"}'::jsonb, NOW(), NOW()),
    (v_admin,  '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'rls-admin@ruma.test', 'x', NOW(), '{}'::jsonb, '{"full_name":"Admin Test"}'::jsonb, NOW(), NOW());

  SELECT COUNT(*) INTO v_count
  FROM public.profiles
  WHERE id IN (v_user_a, v_user_b, v_admin) AND role = 'customer';
  IF v_count <> 3 THEN
    RAISE EXCEPTION 'FAIL: Trigger handle_new_user gagal membuat 3 profile customer (count=%)', v_count;
  END IF;

  -- Ambil varian uji dari seed
  SELECT id, price INTO v_variant_oak, v_oak_price
  FROM public.product_variants WHERE sku = 'RK-01-OAK';
  IF v_variant_oak IS NULL THEN
    RAISE EXCEPTION 'FAIL: Varian seed RK-01-OAK tidak ditemukan';
  END IF;

  SELECT id INTO v_variant_walnut
  FROM public.product_variants WHERE sku = 'RK-01-WALNUT';
  IF v_variant_walnut IS NULL THEN
    RAISE EXCEPTION 'FAIL: Varian seed RK-01-WALNUT tidak ditemukan';
  END IF;

  -- 3. Uji ANON: boleh baca katalog/rooms/blog; dilarang baca profiles/orders/user_addresses
  PERFORM set_config('request.jwt.claims', '{}', TRUE);
  SET LOCAL ROLE anon;

  SELECT COUNT(*) INTO v_count FROM public.products;
  IF v_count <> 20 THEN
    RAISE EXCEPTION 'FAIL: Anon seharusnya membaca 20 produk, dapat %', v_count;
  END IF;

  SELECT COUNT(*) INTO v_count FROM public.rooms;
  IF v_count <> 3 THEN
    RAISE EXCEPTION 'FAIL: Anon seharusnya membaca 3 rooms, dapat %', v_count;
  END IF;

  SELECT COUNT(*) INTO v_count FROM public.room_hotspots;
  IF v_count <> 8 THEN
    RAISE EXCEPTION 'FAIL: Anon seharusnya membaca 8 hotspots, dapat %', v_count;
  END IF;

  SELECT COUNT(*) INTO v_count FROM public.blog_posts;
  IF v_count <> 4 THEN
    RAISE EXCEPTION 'FAIL: Anon seharusnya membaca 4 blog posts, dapat %', v_count;
  END IF;

  v_blocked := FALSE;
  BEGIN
    SELECT COUNT(*) INTO v_count FROM public.profiles;
    IF v_count = 0 THEN v_blocked := TRUE; END IF;
  EXCEPTION WHEN insufficient_privilege THEN
    v_blocked := TRUE;
  END;
  IF NOT v_blocked THEN RAISE EXCEPTION 'FAIL: Anon dapat membaca profiles'; END IF;

  v_blocked := FALSE;
  BEGIN
    SELECT COUNT(*) INTO v_count FROM public.orders;
    IF v_count = 0 THEN v_blocked := TRUE; END IF;
  EXCEPTION WHEN insufficient_privilege THEN
    v_blocked := TRUE;
  END;
  IF NOT v_blocked THEN RAISE EXCEPTION 'FAIL: Anon dapat membaca orders'; END IF;

  v_blocked := FALSE;
  BEGIN
    SELECT COUNT(*) INTO v_count FROM public.user_addresses;
    IF v_count = 0 THEN v_blocked := TRUE; END IF;
  EXCEPTION WHEN insufficient_privilege THEN
    v_blocked := TRUE;
  END;
  IF NOT v_blocked THEN RAISE EXCEPTION 'FAIL: Anon dapat membaca user_addresses'; END IF;

  RESET ROLE;

  -- 4. Uji Isolasi Alamat User A vs User B
  PERFORM set_config('request.jwt.claims', json_build_object('sub', v_user_b, 'role', 'authenticated')::text, TRUE);
  SET LOCAL ROLE authenticated;
  INSERT INTO public.user_addresses (
    user_id, label, recipient_name, phone_encrypted, address_encrypted,
    city_id, city_name, province_name, postal_code
  ) VALUES (
    v_user_b, 'Kos B', 'Budi', 'iv:tag:phoneb', 'iv:tag:addrb',
    '151', 'Jakarta Barat', 'DKI Jakarta', '11470'
  );
  RESET ROLE;

  PERFORM set_config('request.jwt.claims', json_build_object('sub', v_user_a, 'role', 'authenticated')::text, TRUE);
  SET LOCAL ROLE authenticated;

  INSERT INTO public.user_addresses (
    user_id, label, recipient_name, phone_encrypted, address_encrypted,
    city_id, city_name, province_name, postal_code
  ) VALUES (
    v_user_a, 'Kos A', 'Andi', 'iv:tag:phonea', 'iv:tag:addra',
    '152', 'Jakarta Selatan', 'DKI Jakarta', '12190'
  );

  SELECT COUNT(*) INTO v_count FROM public.user_addresses;
  IF v_count <> 1 THEN
    RAISE EXCEPTION 'FAIL: User A melihat % alamat (seharusnya hanya 1 miliknya)', v_count;
  END IF;

  v_blocked := FALSE;
  BEGIN
    INSERT INTO public.user_addresses (
      user_id, label, recipient_name, phone_encrypted, address_encrypted,
      city_id, city_name, province_name, postal_code
    ) VALUES (
      v_user_b, 'Spoof', 'Hacker', 'iv:tag:p', 'iv:tag:a',
      '151', 'Jakarta', 'DKI', '10000'
    );
  EXCEPTION WHEN insufficient_privilege OR check_violation THEN
    v_blocked := TRUE;
  END;
  IF NOT v_blocked THEN
    RAISE EXCEPTION 'FAIL: User A berhasil insert alamat atas nama User B';
  END IF;

  -- 5. Uji User A tidak bisa menaikkan role sendiri
  v_blocked := FALSE;
  BEGIN
    UPDATE public.profiles SET role = 'admin' WHERE id = v_user_a;
  EXCEPTION WHEN insufficient_privilege OR check_violation THEN
    v_blocked := TRUE;
  END;
  IF NOT v_blocked THEN
    RAISE EXCEPTION 'FAIL: User A berhasil mengubah role menjadi admin';
  END IF;

  -- Pastikan update profil sah (full_name) tetap diizinkan
  UPDATE public.profiles SET full_name = 'User A Updated' WHERE id = v_user_a;

  -- 6. Uji User A tidak bisa insert langsung ke orders
  v_blocked := FALSE;
  BEGIN
    INSERT INTO public.orders (
      order_code, user_id, status, subtotal, grand_total,
      shipping_address_encrypted, shipping_city_name, courier_service
    ) VALUES (
      'RUMA-FAKE-000001', v_user_a, 'paid', 1, 1,
      'iv:tag:addr', 'Jakarta', 'FREE'
    );
  EXCEPTION WHEN insufficient_privilege OR check_violation THEN
    v_blocked := TRUE;
  END;
  IF NOT v_blocked THEN
    RAISE EXCEPTION 'FAIL: User A berhasil insert langsung ke orders';
  END IF;

  -- 7. Uji User A tidak bisa memanggil create_order_atomic secara langsung
  v_blocked := FALSE;
  BEGIN
    PERFORM public.create_order_atomic(
      v_user_a, 'RUMA-DIRECT-0001', 0, 'iv:tag:a', 'Jakarta', 'JTR',
      jsonb_build_array(jsonb_build_object('variant_id', v_variant_oak, 'quantity', 1, 'include_assembly', false))
    );
  EXCEPTION WHEN insufficient_privilege THEN
    v_blocked := TRUE;
  END;
  IF NOT v_blocked THEN
    RAISE EXCEPTION 'FAIL: User authenticated masih dapat memanggil create_order_atomic langsung';
  END IF;

  -- Tambah cart item untuk User A agar terverifikasi bersih setelah checkout
  INSERT INTO public.cart_items (user_id, variant_id, quantity, include_assembly)
  VALUES (v_user_a, v_variant_oak, 2, FALSE);

  RESET ROLE;

  -- 8. Checkout via service_role: potong stok 25 -> 23, harga murni DB, cart kosong
  PERFORM set_config('request.jwt.claims', json_build_object('role', 'service_role')::text, TRUE);
  SET LOCAL ROLE service_role;

  v_order_res := public.create_order_atomic(
    v_user_a,
    'RUMA-TEST-000001',
    65000,
    'iv:tag:shipaddr',
    'Jakarta Selatan',
    'JNE Trucking (JTR)',
    jsonb_build_array(
      jsonb_build_object('variant_id', v_variant_oak, 'quantity', 2, 'include_assembly', false)
    )
  );

  v_order_id := (v_order_res ->> 'order_id')::UUID;

  SELECT stock INTO v_stock FROM public.product_variants WHERE id = v_variant_oak;
  IF v_stock <> 23 THEN
    RAISE EXCEPTION 'FAIL: Stok RK-01-OAK seharusnya 23 setelah checkout 2 unit, aktual %', v_stock;
  END IF;

  IF (v_order_res ->> 'subtotal')::BIGINT <> (v_oak_price * 2) THEN
    RAISE EXCEPTION 'FAIL: Subtotal tidak sesuai harga DB';
  END IF;

  IF (v_order_res ->> 'grand_total')::BIGINT <> (v_oak_price * 2 + 65000) THEN
    RAISE EXCEPTION 'FAIL: Grand total tidak sesuai (subtotal + ongkir)';
  END IF;

  SELECT COUNT(*) INTO v_count
  FROM public.payments
  WHERE order_id = v_order_id AND transaction_status = 'pending' AND gross_amount = (v_oak_price * 2 + 65000);
  IF v_count <> 1 THEN
    RAISE EXCEPTION 'FAIL: Record payments awal tidak terbuat dengan benar';
  END IF;

  SELECT COUNT(*) INTO v_count FROM public.cart_items WHERE user_id = v_user_a;
  IF v_count <> 0 THEN
    RAISE EXCEPTION 'FAIL: Keranjang User A tidak dibersihkan setelah checkout';
  END IF;

  -- 9. Uji stok tidak mencukupi melempar exception & tidak mengubah stok
  UPDATE public.product_variants SET stock = 3 WHERE id = v_variant_walnut;
  v_blocked := FALSE;
  BEGIN
    PERFORM public.create_order_atomic(
      v_user_a,
      'RUMA-TEST-000002',
      50000,
      'iv:tag:shipaddr',
      'Jakarta Selatan',
      'JTR',
      jsonb_build_array(
        jsonb_build_object('variant_id', v_variant_walnut, 'quantity', 5, 'include_assembly', false)
      )
    );
  EXCEPTION WHEN raise_exception THEN
    v_blocked := TRUE;
  END;
  IF NOT v_blocked THEN
    RAISE EXCEPTION 'FAIL: Checkout melebihi stok seharusnya ditolak';
  END IF;

  SELECT stock INTO v_stock FROM public.product_variants WHERE id = v_variant_walnut;
  IF v_stock <> 3 THEN
    RAISE EXCEPTION 'FAIL: Stok berubah saat checkout gagal (aktual %)', v_stock;
  END IF;

  RESET ROLE;

  -- 10. User B tidak bisa melihat order User A
  PERFORM set_config('request.jwt.claims', json_build_object('sub', v_user_b, 'role', 'authenticated')::text, TRUE);
  SET LOCAL ROLE authenticated;
  SELECT COUNT(*) INTO v_count FROM public.orders WHERE id = v_order_id;
  IF v_count <> 0 THEN
    RAISE EXCEPTION 'FAIL: User B dapat melihat order User A';
  END IF;
  RESET ROLE;

  -- 11. User A tidak bisa memanggil restore_order_stock_atomic; service_role bisa & idempoten
  PERFORM set_config('request.jwt.claims', json_build_object('sub', v_user_a, 'role', 'authenticated')::text, TRUE);
  SET LOCAL ROLE authenticated;
  v_blocked := FALSE;
  BEGIN
    PERFORM public.restore_order_stock_atomic(v_order_id);
  EXCEPTION WHEN insufficient_privilege THEN
    v_blocked := TRUE;
  END;
  IF NOT v_blocked THEN
    RAISE EXCEPTION 'FAIL: User authenticated berhasil memanggil restore_order_stock_atomic';
  END IF;
  RESET ROLE;

  PERFORM set_config('request.jwt.claims', json_build_object('role', 'service_role')::text, TRUE);
  SET LOCAL ROLE service_role;
  PERFORM public.restore_order_stock_atomic(v_order_id);
  PERFORM public.restore_order_stock_atomic(v_order_id); -- Panggilan kedua wajib idempoten

  SELECT stock INTO v_stock FROM public.product_variants WHERE id = v_variant_oak;
  SELECT status INTO v_status FROM public.orders WHERE id = v_order_id;
  IF v_stock <> 25 OR v_status <> 'cancelled' THEN
    RAISE EXCEPTION 'FAIL: Restore stok gagal atau tidak idempoten (stock=%, status=%)', v_stock, v_status;
  END IF;
  RESET ROLE;

  -- 12. Admin dapat membaca order User A
  UPDATE public.profiles SET role = 'admin' WHERE id = v_admin;
  SELECT role INTO v_role FROM public.profiles WHERE id = v_admin;
  IF v_role <> 'admin' THEN
    RAISE EXCEPTION 'FAIL: Promosi role admin gagal';
  END IF;

  PERFORM set_config('request.jwt.claims', json_build_object('sub', v_admin, 'role', 'authenticated')::text, TRUE);
  SET LOCAL ROLE authenticated;
  SELECT COUNT(*) INTO v_count FROM public.orders WHERE id = v_order_id;
  IF v_count <> 1 THEN
    RAISE EXCEPTION 'FAIL: Admin tidak dapat membaca order User A';
  END IF;
  RESET ROLE;
END $$;

ROLLBACK;

\echo 'ALL RLS TESTS PASSED'

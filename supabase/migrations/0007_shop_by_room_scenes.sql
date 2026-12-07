-- 7. DYNAMIC SHOP BY ROOM SCENES & VISUAL HOTSPOTS
-- Migrates static/legacy room references into editable `public.room_scenes`
-- and upgrades `public.room_hotspots` with `room_scene_id`, `variant_id`,
-- `sort_order`, and stricter [2, 98] percentage bounds.

CREATE TABLE IF NOT EXISTS public.room_scenes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  subtitle TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE DEFAULT ('room-' || substr(gen_random_uuid()::text, 1, 8)),
  dimensions_label TEXT NOT NULL DEFAULT '',
  description TEXT NOT NULL DEFAULT '',
  image_url TEXT NOT NULL,
  bundle_discount_percent INTEGER NOT NULL DEFAULT 10
    CHECK (bundle_discount_percent >= 0 AND bundle_discount_percent <= 50),
  sort_order INTEGER NOT NULL DEFAULT 0,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_room_scenes_active_sort
  ON public.room_scenes (is_active, sort_order ASC, created_at ASC);

CREATE OR REPLACE FUNCTION public.touch_room_scenes_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at := NOW();
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_room_scenes_updated_at ON public.room_scenes;
CREATE TRIGGER trg_room_scenes_updated_at
  BEFORE UPDATE ON public.room_scenes
  FOR EACH ROW EXECUTE FUNCTION public.touch_room_scenes_updated_at();

-- Idempotent initial seed for `public.room_scenes`
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.room_scenes) THEN
    IF EXISTS (SELECT 1 FROM public.rooms) THEN
      INSERT INTO public.room_scenes (
        title,
        subtitle,
        slug,
        dimensions_label,
        description,
        image_url,
        bundle_discount_percent,
        sort_order,
        is_active,
        created_at,
        updated_at
      )
      SELECT
        r.room_type,
        r.name,
        r.slug,
        r.dimensions_label,
        r.description,
        r.cover_image_url,
        10,
        (ROW_NUMBER() OVER (ORDER BY r.created_at ASC, r.id ASC) - 1)::INTEGER,
        r.is_active,
        r.created_at,
        NOW()
      FROM public.rooms r
      ON CONFLICT (slug) DO NOTHING;
    ELSE
      INSERT INTO public.room_scenes (
        title,
        subtitle,
        slug,
        dimensions_label,
        description,
        image_url,
        bundle_discount_percent,
        sort_order,
        is_active
      ) VALUES
        (
          'Apartemen Studio (Jakarta)',
          'Apartemen Studio 21 m² — Urban Work & Rest',
          'studio',
          '21 m²',
          'Menggabungkan area kerja ergonomis, ruang tamu santai, dan tempat tidur dengan penyimpanan masif tanpa rasa sesak.',
          'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?auto=format&fit=crop&w=1400&q=80',
          10,
          0,
          TRUE
        ),
        (
          'Kamar Kos (Kuningan/Bandung)',
          'Kamar Kos Minimalis 3x3.5 m — All-in-One Space',
          'kos',
          '3x3.5 m',
          'Trik menyulap kamar kos sempit terasa lega 2x lipat dengan ranjang hidrolik bagasi dan kursi lipat armrest.',
          'https://images.unsplash.com/photo-1616046229478-9901c5536a45?auto=format&fit=crop&w=1400&q=80',
          10,
          1,
          TRUE
        ),
        (
          'Apartemen 1BR 32 m²',
          'Pantry & Dining Studio — Fleksibilitas Ruang Makan',
          'dining',
          '32 m²',
          'Area dapur & santai yang bisa berubah dari meja kopi ramping 25cm menjadi meja makan pesta 6 orang dalam sekejap.',
          'https://images.unsplash.com/photo-1507089947368-19c1da9775ae?auto=format&fit=crop&w=1400&q=80',
          10,
          2,
          TRUE
        )
      ON CONFLICT (slug) DO NOTHING;
    END IF;
  END IF;
END $$;

-- Upgrade existing `public.room_hotspots` schema without breaking legacy seed/tests
ALTER TABLE public.room_hotspots
  ADD COLUMN IF NOT EXISTS room_scene_id UUID REFERENCES public.room_scenes(id) ON DELETE CASCADE,
  ADD COLUMN IF NOT EXISTS variant_id UUID,
  ADD COLUMN IF NOT EXISTS sort_order INTEGER NOT NULL DEFAULT 1,
  ADD COLUMN IF NOT EXISTS created_at TIMESTAMPTZ NOT NULL DEFAULT NOW();

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conrelid = 'public.room_hotspots'::regclass
      AND conname = 'room_hotspots_variant_id_fkey'
  ) THEN
    ALTER TABLE public.room_hotspots
      ADD CONSTRAINT room_hotspots_variant_id_fkey
      FOREIGN KEY (variant_id) REFERENCES public.product_variants(id) ON DELETE SET NULL;
  END IF;
END $$;

ALTER TABLE public.room_hotspots
  ALTER COLUMN room_id DROP NOT NULL;

-- Backfill existing hotspots to point to their migrated `room_scenes` row
WITH mapped AS (
  SELECT
    h.id AS hotspot_id,
    rs.id AS matched_scene_id,
    COALESCE(h.variant_id, h.default_variant_id) AS matched_variant_id,
    (ROW_NUMBER() OVER (PARTITION BY rs.id ORDER BY h.id ASC))::INTEGER AS seq_order
  FROM public.room_hotspots h
  JOIN public.rooms r ON r.id = h.room_id
  JOIN public.room_scenes rs ON rs.slug = r.slug
  WHERE h.room_scene_id IS NULL
)
UPDATE public.room_hotspots h
SET
  room_scene_id = mapped.matched_scene_id,
  variant_id = COALESCE(h.variant_id, mapped.matched_variant_id),
  sort_order = mapped.seq_order
FROM mapped
WHERE h.id = mapped.hotspot_id;

-- Clamp any legacy coordinates and tighten CHECK constraint to [2, 98]
UPDATE public.room_hotspots
SET
  x_percent = LEAST(98, GREATEST(2, x_percent)),
  y_percent = LEAST(98, GREATEST(2, y_percent))
WHERE x_percent < 2 OR x_percent > 98 OR y_percent < 2 OR y_percent > 98;

DO $$
DECLARE
  v_con RECORD;
BEGIN
  FOR v_con IN
    SELECT conname
    FROM pg_constraint
    WHERE conrelid = 'public.room_hotspots'::regclass
      AND contype = 'c'
      AND (
        pg_get_constraintdef(oid) ILIKE '%x_percent%'
        OR pg_get_constraintdef(oid) ILIKE '%y_percent%'
      )
  LOOP
    EXECUTE format('ALTER TABLE public.room_hotspots DROP CONSTRAINT IF EXISTS %I', v_con.conname);
  END LOOP;
END $$;

ALTER TABLE public.room_hotspots
  ADD CONSTRAINT room_hotspots_x_percent_check CHECK (x_percent >= 2 AND x_percent <= 98),
  ADD CONSTRAINT room_hotspots_y_percent_check CHECK (y_percent >= 2 AND y_percent <= 98);

-- Idempotent hotspot seed when table is empty (fresh DB without seed.sql hotspots)
DO $$
DECLARE
  v_studio_id UUID;
  v_kos_id UUID;
  v_dining_id UUID;
  v_p_nookdesk UUID;
  v_v_nookdesk UUID;
  v_p_senja UUID;
  v_v_senja UUID;
  v_p_grid UUID;
  v_v_grid UUID;
  v_p_liftbed UUID;
  v_v_liftbed UUID;
  v_p_aerofold UUID;
  v_v_aerofold UUID;
  v_p_kinetik UUID;
  v_v_kinetik UUID;
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.room_hotspots) THEN
    SELECT id INTO v_studio_id FROM public.room_scenes WHERE slug = 'studio' LIMIT 1;
    SELECT id INTO v_kos_id FROM public.room_scenes WHERE slug = 'kos' LIMIT 1;
    SELECT id INTO v_dining_id FROM public.room_scenes WHERE slug = 'dining' LIMIT 1;

    SELECT
      p.id,
      COALESCE(
        (SELECT pv.id FROM public.product_variants pv WHERE pv.product_id = p.id AND pv.sku = 'RK-01-OAK' LIMIT 1),
        (SELECT pv.id FROM public.product_variants pv WHERE pv.product_id = p.id ORDER BY pv.created_at ASC LIMIT 1)
      )
    INTO v_p_nookdesk, v_v_nookdesk
    FROM public.products p
    WHERE p.slug = 'meja-lipat-dinding-kompak-nookdesk-3-in-1' AND p.is_active = TRUE
    LIMIT 1;

    SELECT
      p.id,
      COALESCE(
        (SELECT pv.id FROM public.product_variants pv WHERE pv.product_id = p.id AND pv.sku = 'RK-02-SAGE' LIMIT 1),
        (SELECT pv.id FROM public.product_variants pv WHERE pv.product_id = p.id ORDER BY pv.created_at ASC LIMIT 1)
      )
    INTO v_p_senja, v_v_senja
    FROM public.products p
    WHERE p.slug = 'sofa-bed-minimalis-senja-2-seater-to-daybed' AND p.is_active = TRUE
    LIMIT 1;

    SELECT
      p.id,
      COALESCE(
        (SELECT pv.id FROM public.product_variants pv WHERE pv.product_id = p.id AND pv.sku = 'RK-05-NATURAL-ASH' LIMIT 1),
        (SELECT pv.id FROM public.product_variants pv WHERE pv.product_id = p.id ORDER BY pv.created_at ASC LIMIT 1)
      )
    INTO v_p_grid, v_v_grid
    FROM public.products p
    WHERE p.slug = 'partisi-ruang-rak-buku-modular-griddivider-2x4' AND p.is_active = TRUE
    LIMIT 1;

    SELECT
      p.id,
      COALESCE(
        (SELECT pv.id FROM public.product_variants pv WHERE pv.product_id = p.id AND pv.sku = 'RK-03-OAK-WHITE' LIMIT 1),
        (SELECT pv.id FROM public.product_variants pv WHERE pv.product_id = p.id ORDER BY pv.created_at ASC LIMIT 1)
      )
    INTO v_p_liftbed, v_v_liftbed
    FROM public.products p
    WHERE p.slug = 'ranjang-hidrolik-modula-liftbed-storage-120x200' AND p.is_active = TRUE
    LIMIT 1;

    SELECT
      p.id,
      COALESCE(
        (SELECT pv.id FROM public.product_variants pv WHERE pv.product_id = p.id AND pv.sku = 'RK-06-AEROMESH-WHITE' LIMIT 1),
        (SELECT pv.id FROM public.product_variants pv WHERE pv.product_id = p.id ORDER BY pv.created_at ASC LIMIT 1)
      )
    INTO v_p_aerofold, v_v_aerofold
    FROM public.products p
    WHERE p.slug = 'kursi-kerja-lipat-ergonomis-aerofold-lumbar-mesh' AND p.is_active = TRUE
    LIMIT 1;

    SELECT
      p.id,
      COALESCE(
        (SELECT pv.id FROM public.product_variants pv WHERE pv.product_id = p.id AND pv.sku = 'RK-04-OAK-NORDIC' LIMIT 1),
        (SELECT pv.id FROM public.product_variants pv WHERE pv.product_id = p.id ORDER BY pv.created_at ASC LIMIT 1)
      )
    INTO v_p_kinetik, v_v_kinetik
    FROM public.products p
    WHERE p.slug = 'meja-makan-kerja-transformasi-kinetik-drop-leaf-table' AND p.is_active = TRUE
    LIMIT 1;

    IF v_studio_id IS NOT NULL AND v_p_nookdesk IS NOT NULL THEN
      INSERT INTO public.room_hotspots (room_scene_id, product_id, variant_id, x_percent, y_percent, sort_order, note)
      VALUES (v_studio_id, v_p_nookdesk, v_v_nookdesk, 28, 42, 1, 'Meja Lipat Dinding NookDesk');
    END IF;
    IF v_studio_id IS NOT NULL AND v_p_senja IS NOT NULL THEN
      INSERT INTO public.room_hotspots (room_scene_id, product_id, variant_id, x_percent, y_percent, sort_order, note)
      VALUES (v_studio_id, v_p_senja, v_v_senja, 65, 60, 2, 'Sofa Bed Senja 2-Seater');
    END IF;
    IF v_studio_id IS NOT NULL AND v_p_grid IS NOT NULL THEN
      INSERT INTO public.room_hotspots (room_scene_id, product_id, variant_id, x_percent, y_percent, sort_order, note)
      VALUES (v_studio_id, v_p_grid, v_v_grid, 84, 45, 3, 'Partisi Rak GridDivider');
    END IF;
    IF v_kos_id IS NOT NULL AND v_p_liftbed IS NOT NULL THEN
      INSERT INTO public.room_hotspots (room_scene_id, product_id, variant_id, x_percent, y_percent, sort_order, note)
      VALUES (v_kos_id, v_p_liftbed, v_v_liftbed, 52, 62, 1, 'Ranjang Hidrolik Modula LiftBed');
    END IF;
    IF v_kos_id IS NOT NULL AND v_p_aerofold IS NOT NULL THEN
      INSERT INTO public.room_hotspots (room_scene_id, product_id, variant_id, x_percent, y_percent, sort_order, note)
      VALUES (v_kos_id, v_p_aerofold, v_v_aerofold, 18, 55, 2, 'Kursi Kerja Lipat AeroFold');
    END IF;
    IF v_kos_id IS NOT NULL AND v_p_nookdesk IS NOT NULL THEN
      INSERT INTO public.room_hotspots (room_scene_id, product_id, variant_id, x_percent, y_percent, sort_order, note)
      VALUES (v_kos_id, v_p_nookdesk, v_v_nookdesk, 82, 38, 3, 'Meja Gantung Dinding NookDesk');
    END IF;
    IF v_dining_id IS NOT NULL AND v_p_kinetik IS NOT NULL THEN
      INSERT INTO public.room_hotspots (room_scene_id, product_id, variant_id, x_percent, y_percent, sort_order, note)
      VALUES (v_dining_id, v_p_kinetik, v_v_kinetik, 48, 58, 1, 'Meja Makan Fleksibel Kinetik');
    END IF;
    IF v_dining_id IS NOT NULL AND v_p_grid IS NOT NULL THEN
      INSERT INTO public.room_hotspots (room_scene_id, product_id, variant_id, x_percent, y_percent, sort_order, note)
      VALUES (v_dining_id, v_p_grid, v_v_grid, 78, 50, 2, 'Rak Penyekat GridDivider');
    END IF;
  END IF;
END $$;

DELETE FROM public.room_hotspots WHERE room_scene_id IS NULL;

ALTER TABLE public.room_hotspots
  ALTER COLUMN room_scene_id SET NOT NULL;

CREATE INDEX IF NOT EXISTS idx_room_hotspots_room_scene
  ON public.room_hotspots (room_scene_id, sort_order ASC, created_at ASC);

-- Row Level Security & Grants
ALTER TABLE public.room_scenes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.room_hotspots ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "room_scenes_public_read" ON public.room_scenes;
CREATE POLICY "room_scenes_public_read" ON public.room_scenes
  FOR SELECT TO anon, authenticated
  USING (is_active = TRUE OR public.is_admin());

DROP POLICY IF EXISTS "room_scenes_admin_all" ON public.room_scenes;
CREATE POLICY "room_scenes_admin_all" ON public.room_scenes
  FOR ALL TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "room_hotspots_public_read" ON public.room_hotspots;
CREATE POLICY "room_hotspots_public_read" ON public.room_hotspots
  FOR SELECT TO anon, authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.room_scenes rs
      WHERE rs.id = room_scene_id
        AND (rs.is_active = TRUE OR public.is_admin())
    )
  );

DROP POLICY IF EXISTS "room_hotspots_admin_write" ON public.room_hotspots;
DROP POLICY IF EXISTS "room_hotspots_admin_all" ON public.room_hotspots;
CREATE POLICY "room_hotspots_admin_all" ON public.room_hotspots
  FOR ALL TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

GRANT SELECT ON public.room_scenes, public.room_hotspots TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.room_scenes, public.room_hotspots TO authenticated;
GRANT ALL ON public.room_scenes, public.room_hotspots TO service_role;

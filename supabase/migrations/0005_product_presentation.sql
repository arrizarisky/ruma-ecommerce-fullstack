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

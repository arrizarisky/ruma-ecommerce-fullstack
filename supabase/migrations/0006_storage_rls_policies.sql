-- Fase 4B: Bucket Constraints & RLS Policies for Supabase Storage + Tightened Claim Insert Policy

-- 1. Pastikan konfigurasi 3 bucket sesuai kontrak PRD/TRD & AGENTS.md
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES
  (
    'review-media',
    'review-media',
    TRUE,
    5242880,
    ARRAY['image/jpeg', 'image/png', 'image/webp']
  ),
  (
    'product-media',
    'product-media',
    TRUE,
    5242880,
    ARRAY['image/jpeg', 'image/png', 'image/webp']
  ),
  (
    'warranty-evidence',
    'warranty-evidence',
    FALSE,
    31457280,
    ARRAY['video/mp4', 'video/webm']
  )
ON CONFLICT (id) DO UPDATE SET
  public = EXCLUDED.public,
  file_size_limit = EXCLUDED.file_size_limit,
  allowed_mime_types = EXCLUDED.allowed_mime_types;

-- 2. Kebijakan RLS `storage.objects` untuk `review-media` (Public Read, Owner Write/Delete)
DROP POLICY IF EXISTS "ruma_review_media_public_read" ON storage.objects;
CREATE POLICY "ruma_review_media_public_read"
  ON storage.objects
  FOR SELECT
  USING (bucket_id = 'review-media');

DROP POLICY IF EXISTS "ruma_review_media_owner_insert" ON storage.objects;
CREATE POLICY "ruma_review_media_owner_insert"
  ON storage.objects
  FOR INSERT
  TO authenticated
  WITH CHECK (
    bucket_id = 'review-media'
    AND (storage.foldername(name))[1] = auth.uid()::text
  );

DROP POLICY IF EXISTS "ruma_review_media_owner_or_admin_delete" ON storage.objects;
CREATE POLICY "ruma_review_media_owner_or_admin_delete"
  ON storage.objects
  FOR DELETE
  TO authenticated
  USING (
    bucket_id = 'review-media'
    AND (
      (storage.foldername(name))[1] = auth.uid()::text
      OR public.is_admin()
    )
  );

-- 3. Kebijakan RLS `storage.objects` untuk `product-media` (Public Read, Admin Write)
DROP POLICY IF EXISTS "ruma_product_media_public_read" ON storage.objects;
CREATE POLICY "ruma_product_media_public_read"
  ON storage.objects
  FOR SELECT
  USING (bucket_id = 'product-media');

DROP POLICY IF EXISTS "ruma_product_media_admin_insert" ON storage.objects;
CREATE POLICY "ruma_product_media_admin_insert"
  ON storage.objects
  FOR INSERT
  TO authenticated
  WITH CHECK (
    bucket_id = 'product-media'
    AND public.is_admin()
  );

DROP POLICY IF EXISTS "ruma_product_media_admin_update" ON storage.objects;
CREATE POLICY "ruma_product_media_admin_update"
  ON storage.objects
  FOR UPDATE
  TO authenticated
  USING (
    bucket_id = 'product-media'
    AND public.is_admin()
  )
  WITH CHECK (
    bucket_id = 'product-media'
    AND public.is_admin()
  );

DROP POLICY IF EXISTS "ruma_product_media_admin_delete" ON storage.objects;
CREATE POLICY "ruma_product_media_admin_delete"
  ON storage.objects
  FOR DELETE
  TO authenticated
  USING (
    bucket_id = 'product-media'
    AND public.is_admin()
  );

-- 4. Kebijakan RLS `storage.objects` untuk `warranty-evidence` (Private Bucket: Owner & Admin Only)
DROP POLICY IF EXISTS "ruma_warranty_evidence_owner_or_admin_read" ON storage.objects;
CREATE POLICY "ruma_warranty_evidence_owner_or_admin_read"
  ON storage.objects
  FOR SELECT
  TO authenticated
  USING (
    bucket_id = 'warranty-evidence'
    AND (
      (storage.foldername(name))[1] = auth.uid()::text
      OR public.is_admin()
    )
  );

DROP POLICY IF EXISTS "ruma_warranty_evidence_owner_insert" ON storage.objects;
CREATE POLICY "ruma_warranty_evidence_owner_insert"
  ON storage.objects
  FOR INSERT
  TO authenticated
  WITH CHECK (
    bucket_id = 'warranty-evidence'
    AND (storage.foldername(name))[1] = auth.uid()::text
  );

DROP POLICY IF EXISTS "ruma_warranty_evidence_owner_or_admin_delete" ON storage.objects;
CREATE POLICY "ruma_warranty_evidence_owner_or_admin_delete"
  ON storage.objects
  FOR DELETE
  TO authenticated
  USING (
    bucket_id = 'warranty-evidence'
    AND (
      (storage.foldername(name))[1] = auth.uid()::text
      OR public.is_admin()
    )
  );

-- 5. Perketat INSERT policy `public.warranty_claims` agar hanya pesanan delivered/completed
DROP POLICY IF EXISTS "claims_owner_insert" ON public.warranty_claims;
CREATE POLICY "claims_owner_insert"
  ON public.warranty_claims
  FOR INSERT
  WITH CHECK (
    auth.uid() = user_id
    AND EXISTS (
      SELECT 1
      FROM public.orders o
      WHERE o.id = order_id
        AND o.user_id = auth.uid()
        AND o.status IN ('delivered', 'completed')
    )
  );

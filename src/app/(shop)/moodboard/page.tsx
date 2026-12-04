import type { Metadata } from 'next';
import { MoodboardClientLoader } from '@/components/moodboard/MoodboardClientLoader';
import { getUserMoodboards } from '@/lib/queries/moodboards';
import { getAllActiveProducts } from '@/lib/queries/products';
import { createClient } from '@/lib/supabase/server';
import {
  cleanSearchParams,
  moodboardSearchParamsSchema,
} from '@/lib/validators/catalog';

export const metadata: Metadata = {
  title: 'Studio Moodboard 2D Interaktif | Ruma.',
  description:
    'Rancang tata letak furnitur hemat ruang pada kanvas 2D interaktif dengan batas kamar kos dan apartemen studio, lalu simpan desain ke akun RUMA.',
};

export default async function MoodboardPage(
  props: PageProps<'/moodboard'>
) {
  const rawSearch = await props.searchParams;
  const parsedSearch = moodboardSearchParamsSchema.safeParse(
    cleanSearchParams(rawSearch)
  );

  const supabase = await createClient();
  const [
    products,
    {
      data: { user },
    },
  ] = await Promise.all([getAllActiveProducts(), supabase.auth.getUser()]);

  const initialMoodboards = user ? await getUserMoodboards() : [];

  return (
    <MoodboardClientLoader
      products={products}
      initialMoodboards={initialMoodboards}
      isAuthenticated={Boolean(user)}
      preselectedProductSlug={
        parsedSearch.success ? parsedSearch.data.product : undefined
      }
      preselectedVariantSku={
        parsedSearch.success ? parsedSearch.data.variant : undefined
      }
    />
  );
}

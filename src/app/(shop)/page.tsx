import type { Metadata } from 'next';
import { LandingView } from '@/components/landing/LandingView';
import { getPublishedBlogPosts } from '@/lib/queries/blog';
import { getAllActiveProducts } from '@/lib/queries/products';
import { getSmartRecommendations } from '@/lib/queries/recommendations';
import { getActiveRoomScenes } from '@/lib/queries/rooms';
import {
  cleanSearchParams,
  homeSearchParamsSchema,
} from '@/lib/validators/catalog';

export const metadata: Metadata = {
  title: 'Ruma. — Furnitur Multifungsi & Dekorasi Ruang Terbatas',
  description:
    'Platform e-commerce furnitur pintar spesialis apartemen studio dan kamar kos dengan Smart Dimension Filter dan Shop by Room.',
};

export default async function HomePage(props: PageProps<'/'>) {
  const rawSearch = await props.searchParams;
  const parsedSearch = homeSearchParamsSchema.safeParse(
    cleanSearchParams(rawSearch)
  );
  const initialRoomsOpen =
    parsedSearch.success && parsedSearch.data.view === 'rooms';
  const initialRoomSlug = parsedSearch.success
    ? parsedSearch.data.room
    : undefined;

  const [products, rooms, recommendations, blogPosts] = await Promise.all([
    getAllActiveProducts(),
    getActiveRoomScenes(),
    getSmartRecommendations(),
    getPublishedBlogPosts({ limit: 3 }),
  ]);

  return (
    <LandingView
      products={products}
      rooms={rooms}
      recommendations={recommendations}
      blogPosts={blogPosts}
      initialRoomsOpen={initialRoomsOpen}
      initialRoomSlug={initialRoomSlug}
    />
  );
}

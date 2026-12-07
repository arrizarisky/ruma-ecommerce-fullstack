import type { Metadata } from 'next';
import { RoomScenesManagerView } from '@/components/admin/RoomScenesManagerView';
import { getAdminRoomsPageData } from '@/lib/queries/admin-rooms';

export const metadata: Metadata = {
  title: 'Admin Shop by Room | Ruma.',
  description:
    'Kelola ruangan interaktif Shop by Room, unggah foto ruangan, diskon bundle, dan editor titik pin hotspot visual.',
};

export default async function AdminRoomsPage() {
  const { scenes, products } = await getAdminRoomsPageData();

  return (
    <RoomScenesManagerView
      initialScenes={scenes}
      catalogProducts={products}
    />
  );
}

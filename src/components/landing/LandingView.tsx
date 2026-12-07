'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ShopByRoomModal } from '@/components/catalog/ShopByRoomModal';
import { SmartRecommendationsSection } from '@/components/catalog/SmartRecommendationsSection';
import type {
  BlogPostSummary,
  CatalogProduct,
  RoomWithHotspots,
  ScoredRecommendation,
} from '@/types/catalog';
import { CategoryBentoSection } from './CategoryBentoSection';
import { DealsAndPromosSection } from './DealsAndPromosSection';
import { FaqSection } from './FaqSection';
import { FeaturedCollectionsSection } from './FeaturedCollectionsSection';
import { FlashSaleSection } from './FlashSaleSection';
import { HeroSection } from './HeroSection';
import { LatestBlogsSection } from './LatestBlogsSection';
import { NewsletterSection } from './NewsletterSection';
import { TestimonialsSection } from './TestimonialsSection';

interface LandingViewProps {
  products: CatalogProduct[];
  rooms: RoomWithHotspots[];
  recommendations: ScoredRecommendation[];
  blogPosts: BlogPostSummary[];
  initialRoomsOpen: boolean;
  initialRoomSlug?: string;
}

export function LandingView({
  products,
  rooms,
  recommendations,
  blogPosts,
  initialRoomsOpen,
  initialRoomSlug,
}: LandingViewProps) {
  const router = useRouter();
  const [prevInitialOpen, setPrevInitialOpen] = useState(initialRoomsOpen);
  const [prevInitialSlug, setPrevInitialSlug] = useState(initialRoomSlug);
  const [isRoomsOpen, setIsRoomsOpen] = useState(initialRoomsOpen);
  const [selectedRoomSlug, setSelectedRoomSlug] = useState<string | undefined>(
    initialRoomSlug
  );

  if (
    prevInitialOpen !== initialRoomsOpen ||
    prevInitialSlug !== initialRoomSlug
  ) {
    setPrevInitialOpen(initialRoomsOpen);
    setPrevInitialSlug(initialRoomSlug);
    setIsRoomsOpen(initialRoomsOpen);
    if (initialRoomSlug) {
      setSelectedRoomSlug(initialRoomSlug);
    }
  }

  const handleOpenRooms = (roomSlug?: string) => {
    setSelectedRoomSlug(roomSlug);
    setIsRoomsOpen(true);
  };

  const handleCloseRooms = () => {
    setIsRoomsOpen(false);
    if (initialRoomsOpen) {
      router.push('/', { scroll: false });
    }
  };

  return (
    <div className="w-full bg-white text-[#1A241E] font-sans antialiased overflow-x-hidden selection:bg-[#DB9558]/20 selection:text-[#1A241E]">
      <HeroSection rooms={rooms} onOpenRooms={handleOpenRooms} />
      <CategoryBentoSection />
      <FeaturedCollectionsSection products={products} />
      <SmartRecommendationsSection recommendations={recommendations} />
      <FlashSaleSection />
      <DealsAndPromosSection products={products} />
      <TestimonialsSection />
      <LatestBlogsSection posts={blogPosts} />
      <FaqSection />
      <NewsletterSection />

      <ShopByRoomModal
        rooms={rooms}
        isOpen={isRoomsOpen}
        initialRoomSlug={selectedRoomSlug}
        onClose={handleCloseRooms}
      />
    </div>
  );
}

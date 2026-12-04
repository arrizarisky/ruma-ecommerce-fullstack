import type { UserRole } from '@/types/database';

export interface NavbarUserSummary {
  id: string;
  email: string;
  fullName: string;
  firstName: string;
  role: UserRole;
  avatarUrl: string | null;
}

export interface PopularCity {
  name: string;
  multiplier: number;
  province: string;
}

export const POPULAR_CITIES: PopularCity[] = [
  { name: 'DKI Jakarta (Jabodetabek)', multiplier: 1.0, province: 'Jabodetabek' },
  { name: 'Kota Bandung', multiplier: 1.15, province: 'Jawa Barat' },
  { name: 'Kota Surabaya', multiplier: 1.25, province: 'Jawa Timur' },
  { name: 'Kota Semarang', multiplier: 1.2, province: 'Jawa Tengah' },
  { name: 'Kota Medan', multiplier: 1.6, province: 'Sumatera Utara' },
  { name: 'Kota Yogyakarta', multiplier: 1.2, province: 'DI Yogyakarta' },
  { name: 'Kota Denpasar', multiplier: 1.5, province: 'Bali' },
];

export interface MegaMenuColumn {
  title: string;
  items: string[];
}

export const MEGA_MENU_COLUMNS: MegaMenuColumn[] = [
  {
    title: 'Home Furniture',
    items: [
      'Bedroom',
      'Living room',
      'Dining room',
      'Bathroom',
      'Children’s room',
      'Home Office',
      'Lighting',
    ],
  },
  {
    title: 'Office Furniture',
    items: [
      'Desks',
      'Office Chairs',
      'Bookcases',
      'Office Storage',
      'Cubicles',
      'Filing Cabinets',
      'Sofa',
    ],
  },
  {
    title: 'Outdoor Furniture',
    items: [
      'Patio Sets',
      'Outdoor Sofas',
      'Dining Sets',
      'Lounge Chairs',
      'Outdoor Tables',
      'Hammocks',
      'Umbrellas',
    ],
  },
];

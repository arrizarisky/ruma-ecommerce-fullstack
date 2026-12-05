import type { Metadata } from 'next';
import { ProductManagerView } from '@/components/admin/ProductManagerView';
import { getAdminProductsCatalog } from '@/lib/queries/admin-products';

export const metadata: Metadata = {
  title: 'Admin Manajemen Produk | Ruma.',
  description:
    'Kelola katalog furnitur, varian SKU, harga, stok, dan media produk RUMA.',
};

export default async function AdminProductsPage() {
  const { products, categories } = await getAdminProductsCatalog();

  return (
    <ProductManagerView
      initialProducts={products}
      categories={categories}
    />
  );
}

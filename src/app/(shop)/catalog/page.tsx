import type { Metadata } from 'next';
import { CatalogView } from '@/components/catalog/CatalogView';
import { getCatalogProducts, getCategories } from '@/lib/queries/products';
import { parseCatalogSearchParams } from '@/lib/validators/catalog';

export const metadata: Metadata = {
  title: 'Katalog Furnitur & Smart Dimension Filter | Ruma.',
  description:
    'Temukan meja lipat dinding, sofa bed, ranjang hidrolik, dan kursi ergonomis sesuai batas dimensi panjang, lebar, dan tinggi ruangan Anda.',
};

export default async function CatalogPage(props: PageProps<'/catalog'>) {
  const rawSearch = await props.searchParams;
  const filters = parseCatalogSearchParams(rawSearch);

  const [catalogResult, categories] = await Promise.all([
    getCatalogProducts(filters),
    getCategories(),
  ]);

  return (
    <CatalogView
      products={catalogResult.products}
      categories={categories}
      initialFilters={filters}
      totalResults={catalogResult.totalResults}
      currentPage={catalogResult.page}
      itemsPerPage={catalogResult.itemsPerPage}
      totalPages={catalogResult.totalPages}
    />
  );
}

import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { ProductDetailView } from '@/components/product/ProductDetailView';
import { getProductBySlug } from '@/lib/queries/products';
import {
  cleanSearchParams,
  productDetailSearchParamsSchema,
} from '@/lib/validators/catalog';

export async function generateMetadata(
  props: PageProps<'/products/[slug]'>
): Promise<Metadata> {
  const { slug } = await props.params;
  const detail = await getProductBySlug(slug);

  if (!detail) {
    notFound();
  }

  const { product } = detail;

  return {
    title: `${product.name} | Ruma.`,
    description: product.tagline || product.description.slice(0, 155),
    openGraph: {
      title: product.name,
      description: product.tagline || product.description.slice(0, 155),
      images: [product.defaultVariant.imageUrl],
    },
  };
}

export default async function ProductDetailPage(
  props: PageProps<'/products/[slug]'>
) {
  const [{ slug }, rawSearch] = await Promise.all([
    props.params,
    props.searchParams,
  ]);

  const detail = await getProductBySlug(slug);
  if (!detail) {
    notFound();
  }

  const parsedSearch = productDetailSearchParamsSchema.safeParse(
    cleanSearchParams(rawSearch)
  );
  const variantSku = parsedSearch.success
    ? parsedSearch.data.variant
    : undefined;
  const initialOpenAR = parsedSearch.success
    ? Boolean(parsedSearch.data.ar)
    : false;
  const initialTab = parsedSearch.success
    ? parsedSearch.data.tab ?? 'description'
    : 'description';

  const initialVariant =
    (variantSku
      ? detail.product.variants.find(
          (v) => v.sku.toLowerCase() === variantSku.toLowerCase()
        )
      : undefined) ?? detail.product.defaultVariant;

  return (
    <ProductDetailView
      product={detail.product}
      reviews={detail.reviews}
      relatedProducts={detail.relatedProducts}
      initialVariant={initialVariant}
      initialOpenAR={initialOpenAR}
      initialTab={initialTab}
    />
  );
}

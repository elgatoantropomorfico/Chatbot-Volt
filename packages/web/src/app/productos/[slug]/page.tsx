import { notFound } from 'next/navigation';
import { ProductPageLayout } from '@/components/marketing/ProductPageLayout';
import { PRODUCTS, getProductBySlug } from '@/components/marketing/products';

export function generateStaticParams() {
  return PRODUCTS.map((p) => ({ slug: p.slug }));
}

export function generateMetadata({ params }: { params: { slug: string } }) {
  const product = getProductBySlug(params.slug);
  if (!product) return { title: 'Producto — Volt' };
  return {
    title: `${product.label} — Volt`,
    description: product.heroSubtitle,
  };
}

export default function ProductPage({ params }: { params: { slug: string } }) {
  const product = getProductBySlug(params.slug);
  if (!product) notFound();
  return <ProductPageLayout product={product} />;
}

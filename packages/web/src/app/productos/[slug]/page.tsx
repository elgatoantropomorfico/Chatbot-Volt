import { notFound, redirect } from 'next/navigation';
import { PRODUCTS, getProductBySlug } from '@/components/marketing/products';

export function generateStaticParams() {
  return PRODUCTS.map((p) => ({ slug: p.slug }));
}

export default function ProductPage({ params }: { params: { slug: string } }) {
  const product = getProductBySlug(params.slug);
  if (!product) notFound();
  redirect(product.productUrl);
}

'use client';

import Link from 'next/link';
import { ArrowLeft, ExternalLink } from 'lucide-react';

type Props = {
  brand: string;
  productUrl: string;
  ctaLabel: string;
  tone?: 'light' | 'dark' | 'ink';
  className?: string;
};

export function ProductBrandChrome({
  brand,
  productUrl,
  ctaLabel,
  tone = 'dark',
  className = '',
}: Props) {
  return (
    <header className={`vp-chrome vp-chrome--${tone} ${className}`.trim()}>
      <Link href="/productos" className="vp-chrome-back">
        <ArrowLeft size={14} strokeWidth={2.2} />
        <span>Volt</span>
        <em>/ productos</em>
      </Link>
      <div className="vp-chrome-brand">{brand}</div>
      <a
        href={productUrl}
        className="vp-chrome-cta"
        target="_blank"
        rel="noopener noreferrer"
      >
        {ctaLabel}
        <ExternalLink size={13} />
      </a>
    </header>
  );
}

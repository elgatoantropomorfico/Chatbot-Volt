'use client';

import { ExternalLink } from 'lucide-react';
import { ProductBrandChrome } from '../ProductBrandChrome';
import type { ProductDef } from '../products';
import '@/styles/product-brands.css';

export function MenuPage({ product }: { product: ProductDef }) {
  return (
    <div className="vp-root vp-menu">
      <ProductBrandChrome
        brand="Volt Menú digital"
        productUrl={product.productUrl}
        ctaLabel="Entrar"
        tone="light"
      />
      <section className="vp-menu-hero">
        <div className="vp-menu-card">
          <div className="vp-brand">Volt Menú digital</div>
          <h1>Administrá tu carta desde un solo lugar.</h1>
          <p className="vp-lead">
            Una cuenta para operar la carta y la plataforma. Minimal, sin ruido — pensado para el
            ritmo del local.
          </p>
          <a
            href={product.productUrl}
            className="vp-btn vp-btn-primary"
            target="_blank"
            rel="noopener noreferrer"
          >
            Entrar <ExternalLink size={14} />
          </a>
        </div>
      </section>

      <div className="vp-menu-points">
        {[
          ['Carta al día', 'Precios, platos y disponibles se actualizan al momento.'],
          ['Misma cuenta', 'Operás el menú público y la plataforma con un solo login.'],
          ['Mobile-first', 'El comensal lee la carta limpia; el local la administra fácil.'],
        ].map(([t, d]) => (
          <article key={t} className="vp-menu-point">
            <h3>{t}</h3>
            <p>{d}</p>
          </article>
        ))}
      </div>

      <div className="vp-wrap">
        <div className="vp-foot">
          <span>menu.voltaiagents.com</span>
          <a href={product.productUrl} target="_blank" rel="noopener noreferrer">
            {product.productCta} →
          </a>
        </div>
      </div>
    </div>
  );
}

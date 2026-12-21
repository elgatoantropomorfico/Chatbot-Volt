'use client';

import Link from 'next/link';
import { ProductBrandChrome } from '@/components/marketing/ProductBrandChrome';
import { PRODUCTS } from '@/components/marketing/products';
import '@/styles/product-brands.css';

const SWATCH: Record<
  string,
  { bg: string; fg: string; accent: string }
> = {
  recreator: {
    bg: 'linear-gradient(145deg,#1a0b2e,#0a0612)',
    fg: '#faf5ff',
    accent: '#c084fc',
  },
  cards: {
    bg: 'linear-gradient(145deg,#f3f0ff,#ffffff)',
    fg: '#111118',
    accent: '#8b5cf6',
  },
  'veteria-pro': {
    bg: 'linear-gradient(145deg,#ebe6ff,#f8f6ff)',
    fg: '#16141f',
    accent: '#6d5efc',
  },
  presupuestos: {
    bg: 'linear-gradient(145deg,#12151c,#0b0d12)',
    fg: '#eef0f6',
    accent: '#c4b5fd',
  },
  menu: {
    bg: 'linear-gradient(145deg,#f5f5f5,#ffffff)',
    fg: '#0a0a0a',
    accent: '#0a0a0a',
  },
  voltaiagents: {
    bg: 'linear-gradient(145deg,#1a1030,#09070f)',
    fg: '#f5f3ff',
    accent: '#a78bfa',
  },
  neuralfit: {
    bg: 'linear-gradient(145deg,#111,#000)',
    fg: '#fff',
    accent: '#b8ff3d',
  },
};

export default function ProductosIndexPage() {
  return (
    <div className="vp-root vp-index">
      <ProductBrandChrome
        brand="Ecosistema Volt"
        productUrl="https://voltaiagents.com"
        ctaLabel="Plataforma"
        tone="dark"
      />
      <div className="vp-wrap">
        <section className="vp-index-hero">
          <div className="vp-kicker" style={{ color: '#a78bfa' }}>
            Productos
          </div>
          <h1>Cada producto con su marca. Cada marca con su mundo.</h1>
          <p>
            Mini-landings alineadas a las apps reales — no una plantilla genérica. Entrá a la
            página o abrí el producto en vivo.
          </p>
        </section>
        <div className="vp-index-grid">
          {PRODUCTS.map((p) => {
            const s = SWATCH[p.id] ?? SWATCH.voltaiagents;
            return (
              <Link
                key={p.id}
                href={p.href}
                className="vp-index-card"
                style={{ background: s.bg, color: s.fg }}
              >
                <span style={{ color: s.accent, fontWeight: 700, fontSize: 11, letterSpacing: '0.14em', textTransform: 'uppercase' }}>
                  {p.badge}
                </span>
                <strong>{p.label}</strong>
                <span>{p.short}</span>
                <em style={{ color: s.accent }}>Ver página →</em>
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}

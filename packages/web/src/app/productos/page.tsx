'use client';

import type { CSSProperties } from 'react';
import Link from 'next/link';
import { ArrowUpRight, ExternalLink } from 'lucide-react';
import { MarketingShell } from '@/components/marketing/MarketingShell';
import { PRODUCTS } from '@/components/marketing/products';
import '@/styles/intelligent-energy.css';

export default function ProductosIndexPage() {
  return (
    <MarketingShell>
      <section className="ie-page-hero">
        <div className="ie-page-hero-frame" style={{ gridTemplateColumns: '1fr' }}>
          <div className="ie-page-hero-copy" style={{ maxWidth: 720 }}>
            <div className="ie-kicker">Productos Volt</div>
            <h1
              className="ie-hero-title"
              style={{ fontSize: 'clamp(28px, 3.6vw, 42px)', fontWeight: 600, textAlign: 'left' }}
            >
              Un ecosistema. Cada producto con su identidad.
            </h1>
            <p className="ie-hero-sub" style={{ marginLeft: 0, textAlign: 'left' }}>
              De agentes IA a clínicas, gimnasios, menús digitales y tarjetas NFC. Entrá a cada
              producto o abrí la app en vivo.
            </p>
          </div>
        </div>
      </section>

      <div className="ie-content ie-content--solution">
        <div className="ie-product-grid">
          {PRODUCTS.map((p) => (
            <article
              key={p.id}
              className={`ie-product-card${
                p.id === 'menu' || p.id === 'neuralfit' || p.id === 'presupuestos'
                  ? ' ie-product-card--ink'
                  : ''
              }`}
              style={
                {
                  '--ie-product-accent': p.accent,
                  '--ie-product-accent-soft': p.accentSoft,
                } as CSSProperties
              }
            >
              <div className="ie-section-label">{p.badge}</div>
              <h2>{p.label}</h2>
              <p>{p.short}</p>
              <p className="ie-product-card-copy">{p.heroSubtitle}</p>
              <div className="ie-product-card-actions">
                <Link href={p.href} className="ie-btn ie-btn-ghost">
                  Ver página <ArrowUpRight size={14} />
                </Link>
                <a
                  href={p.productUrl}
                  className="ie-btn ie-btn-primary ie-product-cta"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Abrir producto <ExternalLink size={14} />
                </a>
              </div>
            </article>
          ))}
        </div>
      </div>
    </MarketingShell>
  );
}

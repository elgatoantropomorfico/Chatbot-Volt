'use client';

import type { CSSProperties } from 'react';
import Link from 'next/link';
import { ArrowUpRight, ExternalLink } from 'lucide-react';
import { MarketingShell } from './MarketingShell';
import type { ProductDef } from './products';
import { PRODUCT_LINKS } from './products';
import '@/styles/intelligent-energy.css';

const INK_CTA_IDS = new Set(['menu', 'neuralfit', 'presupuestos']);

export function ProductPageLayout({ product }: { product: ProductDef }) {
  const inkCta = INK_CTA_IDS.has(product.id);
  return (
    <MarketingShell>
      <div
        className={`ie-product${inkCta ? ' ie-product--ink-cta' : ''}`}
        style={
          {
            '--ie-product-accent': product.accent,
            '--ie-product-accent-soft': product.accentSoft,
          } as CSSProperties
        }
      >
        <section className="ie-page-hero ie-product-hero">
          <div className="ie-page-hero-frame ie-product-hero-frame">
            <div className="ie-page-hero-copy">
              <div className="ie-kicker ie-product-kicker">{product.badge}</div>
              <h1 className="ie-hero-title ie-product-title">{product.heroTitle}</h1>
              <p className="ie-hero-sub ie-product-sub">{product.heroSubtitle}</p>
              <div className="ie-hero-actions" style={{ justifyContent: 'flex-start' }}>
                <a
                  href={product.productUrl}
                  className="ie-btn ie-btn-primary ie-product-cta"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {product.productCta} <ExternalLink size={15} />
                </a>
                <Link href="/contacto" className="ie-btn ie-btn-ghost">
                  Agendar demo
                </Link>
              </div>
            </div>
            <div className="ie-product-hero-panel" aria-hidden>
              <span className="ie-product-hero-mark">{product.label}</span>
              <p>{product.short}</p>
              <a
                href={product.productUrl}
                className="ie-product-hero-link"
                target="_blank"
                rel="noopener noreferrer"
              >
                {product.productUrl.replace(/^https?:\/\//, '')}
                <ArrowUpRight size={14} />
              </a>
            </div>
          </div>
        </section>

        <div className="ie-content ie-content--solution">
          <div className="ie-split">
            <article className="ie-panel ie-panel--soft" style={{ position: 'relative' }}>
              <span className="ie-card-num">01</span>
              <div className="ie-section-label">Problema</div>
              <h2 className="ie-section-title" style={{ maxWidth: '18ch', fontWeight: 600 }}>
                {product.problema.title}
              </h2>
              {product.problema.paragraphs.map((p) => (
                <p key={p.slice(0, 24)} className="ie-section-sub" style={{ marginBottom: 12 }}>
                  {p}
                </p>
              ))}
            </article>
            <article className="ie-panel ie-panel--soft" style={{ position: 'relative' }}>
              <span className="ie-card-num">02</span>
              <div className="ie-section-label">Solución</div>
              <h2 className="ie-section-title" style={{ maxWidth: '18ch', fontWeight: 600 }}>
                {product.solucion.title}
              </h2>
              {product.solucion.paragraphs.map((p) => (
                <p key={p.slice(0, 24)} className="ie-section-sub" style={{ marginBottom: 12 }}>
                  {p}
                </p>
              ))}
            </article>
          </div>

          <ListBlock label="Beneficios" title="Qué obtenés" items={product.beneficios} num="03" />
          <ListBlock
            label="Funcionalidades"
            title="Qué incluye"
            items={product.funcionalidades}
            num="04"
          />
          <ListBlock label="Casos de uso" title="Dónde aplica" items={product.casosUso} num="05" />

          <section className="ie-panel ie-panel--accent ie-product-access" style={{ position: 'relative' }}>
            <span className="ie-card-num">06</span>
            <div className="ie-section-label">Producto en vivo</div>
            <h2 className="ie-section-title" style={{ fontWeight: 600 }}>
              Acceso directo a {product.label}
            </h2>
            <p className="ie-section-sub" style={{ marginBottom: 18 }}>
              Esta página presenta el producto. Para usarlo, abrí la aplicación oficial:
            </p>
            <a
              href={product.productUrl}
              className="ie-btn ie-btn-primary ie-product-cta"
              target="_blank"
              rel="noopener noreferrer"
            >
              {product.productCta} <ExternalLink size={15} />
            </a>
          </section>

          <section className="ie-product-siblings">
            <div className="ie-section-label">Más productos Volt</div>
            <div className="ie-product-sibling-row">
              {PRODUCT_LINKS.filter((p) => p.href !== product.href).map((p) => (
                <Link key={p.href} href={p.href} className="ie-product-sibling">
                  <strong>{p.label}</strong>
                  <span>{p.short}</span>
                </Link>
              ))}
            </div>
          </section>

          <section className="ie-cta ie-cta--solution">
            <h2>{product.ctaFinal.title}</h2>
            <p>{product.ctaFinal.subtitle}</p>
            <div className="ie-hero-actions">
              <a
                href={product.productUrl}
                className="ie-btn ie-btn-primary ie-product-cta"
                target="_blank"
                rel="noopener noreferrer"
              >
                {product.ctaFinal.buttonLabel} <ArrowUpRight size={15} />
              </a>
              <Link href="/contacto" className="ie-btn ie-btn-ghost">
                Contacto
              </Link>
            </div>
          </section>
        </div>
      </div>
    </MarketingShell>
  );
}

function ListBlock({
  label,
  title,
  items,
  num,
}: {
  label: string;
  title: string;
  items: readonly string[];
  num?: string;
}) {
  const n = Number(num ?? 0);
  const tone = n % 2 === 1 ? 'accent' : 'soft';
  return (
    <section className={`ie-panel ie-panel--${tone}`} style={{ position: 'relative' }}>
      {num ? <span className="ie-card-num">{num}</span> : null}
      <div className="ie-section-label">{label}</div>
      <h2 className="ie-section-title" style={{ marginBottom: 16, fontWeight: 600 }}>
        {title}
      </h2>
      <div className="ie-pill-row" style={{ marginBottom: 14 }}>
        {items.slice(0, 4).map((item) => (
          <span key={item} className="ie-pill">
            {item.replace(/\.$/, '').slice(0, 42)}
          </span>
        ))}
      </div>
      <ul className="ie-list">
        {items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </section>
  );
}

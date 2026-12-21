'use client';

import { ExternalLink } from 'lucide-react';
import { ProductBrandChrome } from '../ProductBrandChrome';
import type { ProductDef } from '../products';
import '@/styles/product-brands.css';

export function PresupuestosPage({ product }: { product: ProductDef }) {
  return (
    <div className="vp-root vp-pre">
      <ProductBrandChrome
        brand="Studio comercial"
        productUrl={product.productUrl}
        ctaLabel="Entrar"
        tone="dark"
      />
      <div className="vp-wrap">
        <section className="vp-pre-hero">
          <div className="vp-kicker">Documento de inversión</div>
          <h1 className="vp-h1">
            <span>Volt</span>
            Presupuestos
          </h1>
          <p className="vp-lead">{product.heroSubtitle}</p>
          <div className="vp-actions">
            <a
              href={product.productUrl}
              className="vp-btn vp-btn-primary"
              target="_blank"
              rel="noopener noreferrer"
            >
              Entrar al studio <ExternalLink size={14} />
            </a>
            <a href="/contacto" className="vp-btn vp-btn-ghost">
              Pedir acceso
            </a>
          </div>
          <div className="vp-pre-watermark" aria-hidden>
            01
          </div>
        </section>

        <div className="vp-pre-doc">
          <h3>Lenguaje editorial</h3>
          <p>
            Construí, editá y exportá propuestas con el mismo criterio visual del entregable
            final. Pantalla y documento hablan igual.
          </p>
        </div>

        <ul className="vp-pre-list">
          {product.funcionalidades.map((f, i) => (
            <li key={f}>
              <b>{String(i + 1).padStart(2, '0')}</b>
              <span>{f}</span>
            </li>
          ))}
        </ul>

        <div className="vp-kicker">Para quién</div>
        <div className="vp-grid-2" style={{ marginBottom: 56 }}>
          {product.casosUso.map((c) => (
            <div
              key={c}
              style={{
                padding: '16px 0',
                borderTop: '1px solid rgba(255,255,255,0.08)',
                fontSize: 15,
              }}
            >
              {c}
            </div>
          ))}
        </div>

        <div className="vp-foot" style={{ borderColor: 'rgba(255,255,255,0.1)' }}>
          <span>Studio comercial · Volt</span>
          <a href={product.productUrl} target="_blank" rel="noopener noreferrer">
            {product.productCta} →
          </a>
        </div>
      </div>
    </div>
  );
}

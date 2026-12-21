'use client';

import { ExternalLink } from 'lucide-react';
import { ProductBrandChrome } from '../ProductBrandChrome';
import type { ProductDef } from '../products';
import '@/styles/product-brands.css';

export function RecreatorPage({ product }: { product: ProductDef }) {
  return (
    <div className="vp-root vp-rec">
      <ProductBrandChrome
        brand="Volt ReCreator"
        productUrl={product.productUrl}
        ctaLabel="Abrir app"
        tone="dark"
      />
      <section className="vp-rec-hero">
        <div className="vp-kicker">Motor de video · Motion system</div>
        <h1 className="vp-h1">{product.heroTitle}</h1>
        <p className="vp-lead">{product.heroSubtitle}</p>
        <div className="vp-actions">
          <a
            href={`${product.productUrl}/login?to=admin`}
            className="vp-btn vp-btn-primary"
            target="_blank"
            rel="noopener noreferrer"
          >
            Entrar al Estudio <ExternalLink size={14} />
          </a>
          <a
            href={`${product.productUrl}/login?to=app`}
            className="vp-btn vp-btn-ghost"
            target="_blank"
            rel="noopener noreferrer"
          >
            App cliente <ExternalLink size={14} />
          </a>
        </div>
        <p className="vp-rec-meta">UI base · sistema de diseño Volt Cards</p>
      </section>

      <div className="vp-rec-split">
        <article className="vp-rec-world vp-rec-world--studio">
          <h3>Estudio</h3>
          <p>
            Diseñá el sistema de motion, personalidades y lenguaje visual. El mundo interno
            donde se define cómo se ve y se mueve cada pieza.
          </p>
        </article>
        <article className="vp-rec-world vp-rec-world--app">
          <h3>App cliente</h3>
          <p>
            Cargá contenido, elegí personalidad y generá videos sobre el mismo motor. Operación
            diaria sin rearmar el sistema.
          </p>
        </article>
      </div>

      <div className="vp-wrap vp-section" style={{ paddingTop: 0 }}>
        <div className="vp-kicker">Por qué existe</div>
        <h2 className="vp-h1" style={{ fontSize: 'clamp(26px, 3.5vw, 40px)', maxWidth: '18ch' }}>
          {product.problema.title}
        </h2>
        <p className="vp-lead" style={{ marginBottom: 28 }}>
          {product.problema.paragraphs[0]}
        </p>
        <div className="vp-grid-2">
          {product.beneficios.map((b) => (
            <div
              key={b}
              className="vp-rec-world"
              style={{ padding: '18px 16px', borderRadius: 16 }}
            >
              <p style={{ margin: 0, opacity: 0.85, fontSize: 14 }}>{b}</p>
            </div>
          ))}
        </div>
        <div className="vp-foot" style={{ marginTop: 48, borderColor: 'rgba(255,255,255,0.1)' }}>
          <span>Un motor. Dos mundos.</span>
          <a href={product.productUrl} target="_blank" rel="noopener noreferrer">
            {product.productCta} →
          </a>
        </div>
      </div>
    </div>
  );
}

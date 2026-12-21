'use client';

import { ExternalLink } from 'lucide-react';
import { ProductBrandChrome } from '../ProductBrandChrome';
import type { ProductDef } from '../products';
import '@/styles/product-brands.css';

export function CardsPage({ product }: { product: ProductDef }) {
  return (
    <div className="vp-root vp-cards">
      <ProductBrandChrome
        brand="Volt Cards · NFC · QR · Social"
        productUrl={product.productUrl}
        ctaLabel="Comprar"
        tone="light"
      />
      <div className="vp-wrap">
        <section className="vp-cards-hero">
          <div>
            <div className="vp-kicker">Tarjetas NFC + perfil digital</div>
            <h1 className="vp-h1">{product.heroTitle}</h1>
            <p className="vp-lead">{product.heroSubtitle}</p>
            <div className="vp-actions">
              <a
                href={product.productUrl}
                className="vp-btn vp-btn-primary"
                target="_blank"
                rel="noopener noreferrer"
              >
                Ir a la tienda <ExternalLink size={14} />
              </a>
              <a
                href={`${product.productUrl}/login`}
                className="vp-btn vp-btn-ghost"
                target="_blank"
                rel="noopener noreferrer"
              >
                Acceder al panel
              </a>
            </div>
          </div>
          <div className="vp-cards-visual" aria-hidden>
            <div className="vp-cards-plastic vp-cards-plastic--black">
              <span>V</span>
            </div>
            <div className="vp-cards-plastic">
              <span>V</span>
            </div>
          </div>
        </section>

        <div className="vp-kicker">Catálogo</div>
        <h2 style={{ fontSize: 28, margin: '0 0 8px', letterSpacing: '-0.02em' }}>
          Elegí tu tarjeta física
        </h2>
        <p className="vp-lead" style={{ marginBottom: 8 }}>
          Dos acabados premium. NFC y QR incluidos. Suscripción anual con Volt Cards Social Media.
        </p>
        <div className="vp-cards-skus">
          <article className="vp-cards-sku">
            <h3>Tarjeta Blanca</h3>
            <p>Minimal · elegante · versátil</p>
            <ul>
              <li>NFC + QR incluidos</li>
              <li>Acabado mate premium</li>
              <li>Volt Cards Social Media</li>
            </ul>
          </article>
          <article className="vp-cards-sku vp-cards-sku--dark">
            <h3>Tarjeta Negra</h3>
            <p>Bold · premium · impacto</p>
            <ul>
              <li>NFC + QR incluidos</li>
              <li>Acabado satinado oscuro</li>
              <li>Volt Cards Social Media</li>
            </ul>
          </article>
        </div>

        <div className="vp-kicker">Todo incluido</div>
        <h2 style={{ fontSize: 26, margin: '0 0 16px', maxWidth: '22ch' }}>
          Hardware + software en una suscripción
        </h2>
        <div className="vp-cards-features">
          {[
            ['NFC', 'Un toque en iPhone o Android. Sin apps.'],
            ['QR', 'Impreso en la tarjeta para cualquier cámara.'],
            ['Social Media', 'Perfil editable con 8 plantillas × 2 modos.'],
            ['En vivo', 'Cambiá links y diseño sin reimprimir.'],
          ].map(([t, d]) => (
            <div key={t} className="vp-cards-feat">
              <strong>{t}</strong>
              <span>{d}</span>
            </div>
          ))}
        </div>

        <div className="vp-foot">
          <span>cards.voltaiagents.com</span>
          <a href={product.productUrl} target="_blank" rel="noopener noreferrer">
            {product.productCta} →
          </a>
        </div>
      </div>
    </div>
  );
}

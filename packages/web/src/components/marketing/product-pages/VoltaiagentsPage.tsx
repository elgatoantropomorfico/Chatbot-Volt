'use client';

import { ExternalLink } from 'lucide-react';
import { ProductBrandChrome } from '../ProductBrandChrome';
import type { ProductDef } from '../products';
import '@/styles/product-brands.css';

export function VoltaiagentsPage({ product }: { product: ProductDef }) {
  return (
    <div className="vp-root vp-agents">
      <ProductBrandChrome
        brand="Volt AI Agents"
        productUrl={product.productUrl}
        ctaLabel="Acceder"
        tone="dark"
      />
      <div className="vp-wrap">
        <section className="vp-agents-hero">
          <div>
            <div className="vp-kicker">Intelligent Energy · Plataforma</div>
            <h1 className="vp-h1">{product.heroTitle}</h1>
            <p className="vp-lead">{product.heroSubtitle}</p>
            <div className="vp-actions">
              <a
                href={product.productUrl}
                className="vp-btn vp-btn-primary"
                target="_blank"
                rel="noopener noreferrer"
              >
                Acceder a la plataforma <ExternalLink size={14} />
              </a>
              <a href="/contacto" className="vp-btn vp-btn-ghost">
                Agendar demo
              </a>
            </div>
            <div className="vp-agents-chips">
              <span>WhatsApp</span>
              <span>Instagram</span>
              <span>Facebook</span>
              <span>CRM / Zoho</span>
              <span>Turnos & leads</span>
            </div>
          </div>
          <div className="vp-agents-orb" aria-hidden />
        </section>

        <div className="vp-agents-blocks">
          {[
            ['Agentes por tenant', 'Chatbot entrenado con el contexto y las ofertas de tu negocio.'],
            ['Canales Meta', 'Conversaciones oficiales en WhatsApp e Instagram desde un panel.'],
            ['Captura estructurada', 'Leads, turnos y casos listos para CRM — sin chats perdidos.'],
          ].map(([t, d]) => (
            <article key={t} className="vp-agents-block">
              <h3>{t}</h3>
              <p>{d}</p>
            </article>
          ))}
        </div>

        <div className="vp-kicker">Dónde aplica</div>
        <div className="vp-grid-2" style={{ marginBottom: 48 }}>
          {product.casosUso.map((c) => (
            <div
              key={c}
              className="vp-agents-block"
              style={{ padding: '14px 16px' }}
            >
              <p style={{ margin: 0, opacity: 0.85 }}>{c}</p>
            </div>
          ))}
        </div>

        <div className="vp-foot" style={{ borderColor: 'rgba(255,255,255,0.1)' }}>
          <span>voltaiagents.com</span>
          <a href={product.productUrl} target="_blank" rel="noopener noreferrer">
            {product.productCta} →
          </a>
        </div>
      </div>
    </div>
  );
}

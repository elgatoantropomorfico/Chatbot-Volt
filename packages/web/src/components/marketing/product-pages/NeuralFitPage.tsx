'use client';

import { ExternalLink } from 'lucide-react';
import { ProductBrandChrome } from '../ProductBrandChrome';
import type { ProductDef } from '../products';
import '@/styles/product-brands.css';

export function NeuralFitPage({ product }: { product: ProductDef }) {
  return (
    <div className="vp-root vp-nf">
      <ProductBrandChrome
        brand="NeuralFit"
        productUrl={product.productUrl}
        ctaLabel="Registrarme"
        tone="ink"
      />
      <div className="vp-wrap">
        <section className="vp-nf-hero">
          <div className="vp-kicker">Tu gimnasio en tu bolsillo</div>
          <h1 className="vp-h1">
            Entrená <span className="outline">mejor.</span>
            <br />
            Progresá <span className="lime">más.</span>
          </h1>
          <p className="vp-lead">{product.heroSubtitle}</p>
          <div className="vp-actions">
            <a
              href={product.productUrl}
              className="vp-btn vp-btn-primary"
              target="_blank"
              rel="noopener noreferrer"
            >
              Crear mi cuenta gratis <ExternalLink size={14} />
            </a>
            <a
              href={product.productUrl}
              className="vp-btn vp-btn-ghost"
              target="_blank"
              rel="noopener noreferrer"
            >
              Ver la app
            </a>
          </div>
        </section>

        <div className="vp-nf-grid">
          {[
            ['Membresías digitales', 'Accedé a gimnasios asociados 100% desde la app.'],
            ['Rutinas personalizadas', 'Tus profesores te asignan el plan para tus objetivos.'],
            ['Seguimiento completo', 'Historial, calorías, estadísticas y progreso real.'],
          ].map(([t, d]) => (
            <article key={t} className="vp-nf-card">
              <h3>{t}</h3>
              <p>{d}</p>
            </article>
          ))}
        </div>

        <div className="vp-kicker">Empezá en 3 pasos</div>
        <div className="vp-nf-steps">
          <div className="vp-nf-step">
            <b>01</b>
            <h3>Creá tu cuenta</h3>
            <p>Registrate gratis y completá tu perfil.</p>
          </div>
          <div className="vp-nf-step">
            <b>02</b>
            <h3>Elegí tu gimnasio</h3>
            <p>Seleccioná un asociado y activá la membresía.</p>
          </div>
          <div className="vp-nf-step">
            <b>03</b>
            <h3>Empezá a entrenar</h3>
            <p>Recibí rutinas y seguí tu progreso.</p>
          </div>
        </div>

        <div className="vp-nf-banner">
          <h2>
            Entrená.
            <br />
            Tu mejor versión te espera.
          </h2>
          <a href={product.productUrl} target="_blank" rel="noopener noreferrer">
            Ir a NeuralFit
          </a>
        </div>

        <div className="vp-foot" style={{ borderColor: 'rgba(184,255,61,0.2)' }}>
          <span>neuralfit.co · iOS & Android</span>
          <a href={product.productUrl} target="_blank" rel="noopener noreferrer">
            {product.productCta} →
          </a>
        </div>
      </div>
    </div>
  );
}

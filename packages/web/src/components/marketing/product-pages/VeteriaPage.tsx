'use client';

import { ExternalLink } from 'lucide-react';
import { ProductBrandChrome } from '../ProductBrandChrome';
import type { ProductDef } from '../products';
import '@/styles/product-brands.css';

const DAYS = [
  { d: 'LU', n: '21', on: true },
  { d: 'MA', n: '22' },
  { d: 'MI', n: '23' },
  { d: 'JU', n: '24' },
  { d: 'VI', n: '25' },
  { d: 'SÁ', n: '26' },
  { d: 'DO', n: '27' },
];

export function VeteriaPage({ product }: { product: ProductDef }) {
  return (
    <div className="vp-root vp-vet">
      <ProductBrandChrome
        brand="Veteria Pro"
        productUrl={product.productUrl}
        ctaLabel="Acceder"
        tone="light"
      />
      <div className="vp-wrap">
        <section className="vp-vet-hero">
          <div>
            <div className="vp-kicker">Sistema de gestión veterinaria</div>
            <h1 className="vp-h1">{product.heroTitle}</h1>
            <p className="vp-lead">{product.heroSubtitle}</p>
            <div className="vp-actions">
              <a
                href={`${product.productUrl}/login`}
                className="vp-btn vp-btn-primary"
                target="_blank"
                rel="noopener noreferrer"
              >
                Acceder <ExternalLink size={14} />
              </a>
              <a
                href={product.productUrl}
                className="vp-btn vp-btn-ghost"
                target="_blank"
                rel="noopener noreferrer"
              >
                Probar la interfaz
              </a>
            </div>
          </div>
          <div className="vp-vet-mock" aria-hidden>
            <div className="vp-vet-mock-top">
              <span>Agenda</span>
              <span style={{ opacity: 0.5 }}>Hoy · lun 21</span>
            </div>
            <div className="vp-vet-days">
              {DAYS.map((x) => (
                <div key={x.n} className={`vp-vet-day${x.on ? ' is-on' : ''}`}>
                  {x.d}
                  <strong>{x.n}</strong>
                </div>
              ))}
            </div>
            <div className="vp-vet-slot">
              <time>09:40</time>
              <div>
                <b>Simón</b>
                <span>Curación</span>
              </div>
              <span className="vp-vet-pill">Cita</span>
            </div>
            <div className="vp-vet-slot">
              <time>12:10</time>
              <div>
                <b>Coco</b>
                <span>Control</span>
              </div>
              <span className="vp-vet-pill">Cita</span>
            </div>
            <div className="vp-vet-slot">
              <time>17:30</time>
              <div>
                <b>Rocky</b>
                <span>Vacuna</span>
              </div>
              <span className="vp-vet-pill">Cita</span>
            </div>
          </div>
        </section>

        <div className="vp-kicker">Todo lo que usa la clínica</div>
        <h2 style={{ fontSize: 28, margin: '0 0 16px', maxWidth: '18ch' }}>
          Una ficha, una agenda, una internación.
        </h2>
        <div className="vp-vet-modules">
          {[
            ['Agenda de citas', 'Las visitas del dueño. La tira de días se estira al borde.'],
            ['Internación', 'Indicaciones y tomas del día. Completar no cierra el tratamiento.'],
            ['Calendario de tareas', 'Arranca en la próxima toma abierta, no a la medianoche.'],
            ['Pantallas de boxes', 'La sala ve y confirma la tarea del box, por clínica.'],
            ['Stock y analítica', 'Inventario y ocupación. Sin inventar facturación.'],
            ['Roles', 'Admin, médico y pasante: cada uno ve lo que corresponde.'],
          ].map(([t, d]) => (
            <article key={t} className="vp-vet-mod">
              <h3>{t}</h3>
              <p>{d}</p>
            </article>
          ))}
        </div>

        <div className="vp-kicker">Quién ve qué</div>
        <div className="vp-vet-roles">
          <div className="vp-vet-role">
            <h4>Admin</h4>
            <p>Arma la clínica, asigna y puede cerrar tomas abiertas o de pasantes.</p>
          </div>
          <div className="vp-vet-role">
            <h4>Médico</h4>
            <p>Atiende, indica y completa. Agenda e internación conviven, separadas.</p>
          </div>
          <div className="vp-vet-role">
            <h4>Pasante</h4>
            <p>Ve el calendario internado. Completa solo la toma asignada.</p>
          </div>
        </div>

        <div className="vp-foot">
          <span>Pacientes, agenda, internación y boxes. En la misma clínica.</span>
          <a href={product.productUrl} target="_blank" rel="noopener noreferrer">
            {product.productCta} →
          </a>
        </div>
      </div>
    </div>
  );
}

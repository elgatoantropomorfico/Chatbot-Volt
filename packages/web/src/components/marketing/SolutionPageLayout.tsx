'use client';

import type { ReactNode } from 'react';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { MarketingShell } from './MarketingShell';
import { DEMO_MAILTO } from './constants';
import { VoltVoiceOrb } from './VoltVoiceOrb';
import type { HeroVisualType } from './visuals';
import '@/styles/intelligent-energy.css';

type LiveVariant = Extract<HeroVisualType, 'chat' | 'meta' | 'turnos' | 'software'>;

export interface SolutionPageProps {
  badge: string;
  heroTitle: string;
  heroSubtitle: string;
  heroCtaLabel: string;
  heroVisual?: HeroVisualType;
  problema: { title: string; paragraphs: string[] };
  solucion: { title: string; paragraphs: string[] };
  beneficios?: readonly string[];
  funcionalidades?: readonly string[];
  casosUso?: readonly string[];
  aplicaciones?: readonly string[];
  queDesarrollamos?: readonly string[];
  enfoque?: readonly string[];
  extraSection?: ReactNode;
  ctaFinal: {
    title: string;
    subtitle: string;
    buttonLabel: string;
    buttonHref?: string;
  };
}

function asLiveVariant(visual: HeroVisualType): LiveVariant {
  if (visual === 'meta' || visual === 'turnos' || visual === 'software') return visual;
  return 'chat';
}

export function SolutionPageLayout(props: SolutionPageProps) {
  const ctaHref = props.ctaFinal.buttonHref ?? DEMO_MAILTO;
  const visual = props.heroVisual ?? 'chat';
  const liveVariant = asLiveVariant(visual);
  let blockIndex = 2;

  const nextNum = () => {
    blockIndex += 1;
    return String(blockIndex).padStart(2, '0');
  };

  return (
    <MarketingShell>
      <section className="ie-page-hero ie-page-hero--voice">
        <div className={`ie-page-hero-frame ie-page-hero-frame--${liveVariant}`}>
          <div className="ie-page-hero-copy">
            <div className="ie-kicker">{props.badge}</div>
            <h1
              className="ie-hero-title"
              style={{
                fontSize: 'clamp(28px, 3.6vw, 40px)',
                fontWeight: 600,
                textAlign: 'left',
              }}
            >
              {props.heroTitle}
            </h1>
            <p className="ie-hero-sub" style={{ marginLeft: 0, textAlign: 'left' }}>
              {props.heroSubtitle}
            </p>
            <div className="ie-hero-actions" style={{ justifyContent: 'flex-start' }}>
              <a href={ctaHref} className="ie-btn ie-btn-primary">
                {props.heroCtaLabel} <ArrowUpRight size={15} />
              </a>
              <Link href="/contacto" className="ie-btn ie-btn-ghost">
                Agendar demo
              </Link>
            </div>
          </div>
          <div className="ie-page-hero-visual ie-page-hero-visual--voice">
            <VoltVoiceOrb variant={liveVariant} />
          </div>
        </div>
      </section>

      <div className="ie-content ie-content--solution">
        <div className="ie-split">
          <article className="ie-panel ie-panel--soft" style={{ position: 'relative' }}>
            <span className="ie-card-num">01</span>
            <div className="ie-section-label">Problema</div>
            <h2 className="ie-section-title" style={{ maxWidth: '18ch', fontWeight: 600 }}>
              {props.problema.title}
            </h2>
            {props.problema.paragraphs.map((p) => (
              <p key={p.slice(0, 24)} className="ie-section-sub" style={{ marginBottom: 12 }}>
                {p}
              </p>
            ))}
          </article>
          <article className="ie-panel ie-panel--soft" style={{ position: 'relative' }}>
            <span className="ie-card-num">02</span>
            <div className="ie-section-label">Solución</div>
            <h2 className="ie-section-title" style={{ maxWidth: '18ch', fontWeight: 600 }}>
              {props.solucion.title}
            </h2>
            {props.solucion.paragraphs.map((p) => (
              <p key={p.slice(0, 24)} className="ie-section-sub" style={{ marginBottom: 12 }}>
                {p}
              </p>
            ))}
          </article>
        </div>

        {props.beneficios && props.beneficios.length > 0 && (
          <ListBlock
            label="Beneficios"
            title="Qué obtenés"
            items={props.beneficios}
            num={nextNum()}
          />
        )}
        {props.funcionalidades && props.funcionalidades.length > 0 && (
          <ListBlock
            label="Funcionalidades"
            title="Qué puede hacer"
            items={props.funcionalidades}
            num={nextNum()}
          />
        )}
        {props.casosUso && props.casosUso.length > 0 && (
          <ListBlock
            label="Casos de uso"
            title="Aplicaciones concretas"
            items={props.casosUso}
            num={nextNum()}
          />
        )}
        {props.aplicaciones && props.aplicaciones.length > 0 && (
          <ListBlock
            label="Aplicaciones"
            title="Ideal para"
            items={props.aplicaciones}
            num={nextNum()}
          />
        )}
        {props.queDesarrollamos && props.queDesarrollamos.length > 0 && (
          <ListBlock
            label="Desarrollo"
            title="Qué desarrollamos"
            items={props.queDesarrollamos}
            num={nextNum()}
          />
        )}
        {props.enfoque && props.enfoque.length > 0 && (
          <ListBlock
            label="Enfoque"
            title="Cada proyecto se desarrolla con foco en"
            items={props.enfoque}
            num={nextNum()}
          />
        )}

        {props.extraSection ? <div className="ie-solution-extra">{props.extraSection}</div> : null}

        <section className="ie-cta ie-cta--solution">
          <h2>{props.ctaFinal.title}</h2>
          <p>{props.ctaFinal.subtitle}</p>
          <div className="ie-hero-actions">
            <a href={ctaHref} className="ie-btn ie-btn-primary">
              {props.ctaFinal.buttonLabel} <ArrowUpRight size={15} />
            </a>
            <Link href="/contacto" className="ie-btn ie-btn-ghost">
              Contacto
            </Link>
          </div>
        </section>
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
  // 03/05… fuertes; 04/06… miméticas (1–2 ya son soft en el split)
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

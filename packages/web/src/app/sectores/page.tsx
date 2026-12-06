'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { MarketingShell } from '@/components/marketing/MarketingShell';
import { DEMO_MAILTO } from '@/components/marketing/constants';
import { usePrefersReducedMotion } from '@/components/energy/hooks';
import '@/styles/intelligent-energy.css';

/** voltskills/stepped-fullpage-scroll */
const TRANSITION_MS = 900;
const WHEEL_COOLDOWN = 780;
const WHEEL_THRESHOLD = 28;
const TOUCH_THRESHOLD = 56;

type Sector = {
  id: string;
  num: string;
  title: string;
  tag: string;
  desc: string;
  points: string[];
  hue: string;
  hue2: string;
};

const SECTORS: Sector[] = [
  {
    id: 'salud',
    num: '01',
    title: 'Salud y clínicas',
    tag: 'Care ops',
    desc: 'Turnos, WhatsApp, recordatorios y seguimiento de pacientes sin saturar recepción.',
    points: ['Agenda automática', 'Confirmaciones', 'Derivación por área'],
    hue: '#a78bfa',
    hue2: '#67e8f9',
  },
  {
    id: 'educacion',
    num: '02',
    title: 'Educación',
    tag: 'Admissions',
    desc: 'Aspirantes atendidos al instante, calificación de interés y seguimiento comercial.',
    points: ['FAQ 24/7', 'Captura de leads', 'Embudo de inscripción'],
    hue: '#e879f9',
    hue2: '#c4b5fd',
  },
  {
    id: 'inmobiliarias',
    num: '03',
    title: 'Inmobiliarias',
    tag: 'Real estate',
    desc: 'Calificación de prospectos, visitas y nurturing hasta el cierre.',
    points: ['Filtro de interés', 'Agenda de visitas', 'Seguimiento CRM'],
    hue: '#ff7a3d',
    hue2: '#fbbf24',
  },
  {
    id: 'comercio',
    num: '04',
    title: 'Comercios',
    tag: 'Retail',
    desc: 'Atención inmediata, catálogo conversacional y ventas asistidas por IA.',
    points: ['Respuesta al toque', 'FAQ de stock', 'Upsell suave'],
    hue: '#34d399',
    hue2: '#a78bfa',
  },
  {
    id: 'comercial',
    num: '05',
    title: 'Equipos comerciales',
    tag: 'Revenue',
    desc: 'Oportunidades ordenadas, seguimiento y métricas de conversión en tiempo real.',
    points: ['Pipeline vivo', 'Handoff limpio', 'Reportes claros'],
    hue: '#60a5fa',
    hue2: '#e879f9',
  },
];

/** 0..n-1 sectores + 1 paso final "Otro rubro" */
const OUTRO_INDEX = SECTORS.length;
const MAX_INDEX = OUTRO_INDEX;
const STEP = 360 / SECTORS.length;

export default function SectoresPage() {
  return (
    <MarketingShell>
      <SectorField />
    </MarketingShell>
  );
}

function SectorField() {
  const reduced = usePrefersReducedMotion();
  const root = useRef<HTMLDivElement>(null);
  const indexRef = useRef(0);
  const animating = useRef(false);
  const lastWheel = useRef(0);
  const touchStartY = useRef(0);
  const unlockTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const detailSwapTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [index, setIndex] = useState(0);
  const [displayIndex, setDisplayIndex] = useState(0);
  const [detailPhase, setDetailPhase] = useState<'in' | 'out'>('in');

  const isOutro = index === OUTRO_INDEX;
  const sectorIdx = Math.min(displayIndex, SECTORS.length - 1);
  const sector = SECTORS[sectorIdx];
  const ringIdx = Math.min(index, SECTORS.length - 1);
  const ringRot = -ringIdx * STEP;
  // Hue del tambor / watermark sigue al índice activo (no al texto en fade)
  const activeHue = SECTORS[ringIdx];

  const nodes = useMemo(() => SECTORS.map((s, i) => ({ ...s, i })), []);

  const goTo = useCallback((next: number) => {
    if (animating.current) return;
    const clamped = Math.min(MAX_INDEX, Math.max(0, next));
    if (clamped === indexRef.current) return;
    animating.current = true;
    indexRef.current = clamped;
    setIndex(clamped);
    if (unlockTimer.current) clearTimeout(unlockTimer.current);
    unlockTimer.current = setTimeout(() => {
      animating.current = false;
    }, TRANSITION_MS);
  }, []);

  useEffect(() => {
    if (reduced) return;
    const prevBody = document.body.style.overflow;
    const prevHtml = document.documentElement.style.overflow;
    document.body.style.overflow = 'hidden';
    document.documentElement.style.overflow = 'hidden';
    document.documentElement.classList.add('ie-field-locked');
    const lenis = (window as unknown as { __voltLenis?: { stop: () => void; start: () => void } })
      .__voltLenis;
    lenis?.stop?.();
    return () => {
      document.body.style.overflow = prevBody;
      document.documentElement.style.overflow = prevHtml;
      document.documentElement.classList.remove('ie-field-locked');
      lenis?.start?.();
      if (unlockTimer.current) clearTimeout(unlockTimer.current);
    };
  }, [reduced]);

  useEffect(() => {
    if (reduced) return;
    const el = root.current;
    if (!el) return;

    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      if (animating.current) return;
      if (Math.abs(e.deltaY) < WHEEL_THRESHOLD) return;
      const now = Date.now();
      if (now - lastWheel.current < WHEEL_COOLDOWN) return;
      lastWheel.current = now;
      if (e.deltaY > 0) goTo(indexRef.current + 1);
      else goTo(indexRef.current - 1);
    };

    const onTouchStart = (e: TouchEvent) => {
      touchStartY.current = e.touches[0]?.clientY ?? 0;
    };
    const onTouchEnd = (e: TouchEvent) => {
      const endY = e.changedTouches[0]?.clientY ?? touchStartY.current;
      const deltaY = touchStartY.current - endY;
      if (Math.abs(deltaY) < TOUCH_THRESHOLD) return;
      if (animating.current) return;
      if (deltaY > 0) goTo(indexRef.current + 1);
      else goTo(indexRef.current - 1);
    };

    const onKey = (e: KeyboardEvent) => {
      if (animating.current) return;
      if (e.key === 'ArrowDown' || e.key === 'PageDown' || e.key === ' ') {
        e.preventDefault();
        goTo(indexRef.current + 1);
      } else if (e.key === 'ArrowUp' || e.key === 'PageUp') {
        e.preventDefault();
        goTo(indexRef.current - 1);
      } else if (e.key === 'Home') {
        e.preventDefault();
        goTo(0);
      } else if (e.key === 'End') {
        e.preventDefault();
        goTo(MAX_INDEX);
      }
    };

    el.addEventListener('wheel', onWheel, { passive: false });
    el.addEventListener('touchstart', onTouchStart, { passive: true });
    el.addEventListener('touchend', onTouchEnd, { passive: true });
    window.addEventListener('keydown', onKey);
    return () => {
      el.removeEventListener('wheel', onWheel);
      el.removeEventListener('touchstart', onTouchStart);
      el.removeEventListener('touchend', onTouchEnd);
      window.removeEventListener('keydown', onKey);
    };
  }, [reduced, goTo]);

  useEffect(() => {
    // En outro no cambiamos el sector mostrado; solo el panel
    if (index === OUTRO_INDEX) {
      setDetailPhase('out');
      return;
    }
    if (index === displayIndex) {
      setDetailPhase('in');
      return;
    }
    setDetailPhase('out');
    if (detailSwapTimer.current) clearTimeout(detailSwapTimer.current);
    detailSwapTimer.current = setTimeout(() => {
      setDisplayIndex(index);
      setDetailPhase('in');
    }, 160);
    return () => {
      if (detailSwapTimer.current) clearTimeout(detailSwapTimer.current);
    };
  }, [index, displayIndex]);

  if (reduced) {
    return (
      <div className="ie-field ie-field--reduced">
        <header className="ie-field-intro">
          <p className="ie-kicker">Sectores</p>
          <h1>Operamos donde duele el tiempo</h1>
        </header>
        {SECTORS.map((s) => (
          <article key={s.id} className="ie-field-card-static" id={s.id}>
            <span>{s.num}</span>
            <h2>{s.title}</h2>
            <p>{s.desc}</p>
          </article>
        ))}
        <div className="ie-field-card-static">
          <h2>¿Otro rubro?</h2>
          <p>Contanos el tuyo y lo armamos a medida.</p>
          <a href={DEMO_MAILTO}>Contanos el tuyo</a>
        </div>
      </div>
    );
  }

  // Solo --ring-rot: @property lo interpola y los labels contra-rotan en sync
  const ringStyle = {
    ['--ring-rot' as string]: `${ringRot}deg`,
  };

  return (
    <div
      ref={root}
      className={`ie-field ie-field--stepped${isOutro ? ' is-outro' : ''}`}
      style={{
        ['--field-hue' as string]: activeHue.hue,
        ['--field-hue2' as string]: activeHue.hue2,
      }}
    >
      <div className="ie-field-stage">
        <div className="ie-field-wash" aria-hidden />
        <div className="ie-field-grid" aria-hidden />

        <header className={`ie-field-intro${isOutro ? ' is-dim' : ''}`}>
          <p className="ie-kicker">Sectores</p>
          <h1 className="ie-field-intro-title">
            Operamos donde
            <br />
            <em>duele el tiempo</em>
          </h1>
        </header>

        <div className={`ie-field-body${isOutro ? ' is-dim' : ''}`}>
          <div
            className={`ie-field-detail ${detailPhase === 'out' || isOutro ? 'is-out' : 'is-in'}`}
            aria-hidden={isOutro}
          >
            <span className="ie-field-num" aria-hidden>
              {sector.num}
            </span>
            <span
              className="ie-field-watermark"
              aria-hidden
              style={{ color: activeHue.hue }}
            >
              {activeHue.num}
            </span>
            <p className="ie-field-tag">{sector.tag}</p>
            <h2>{sector.title}</h2>
            <p className="ie-field-desc">{sector.desc}</p>
            <ul className="ie-field-points">
              {sector.points.map((p) => (
                <li key={p}>{p}</li>
              ))}
            </ul>
          </div>

          <div className="ie-field-arena ie-field-arena--desk">
            <div className="ie-field-core" aria-hidden>
              <span className="ie-field-core-glow" />
              <span className="ie-field-core-ring" />
              <span className="ie-field-core-ring ie-field-core-ring--2" />
              <img src="/logo_real_volt.svg" alt="" width={42} height={42} className="ie-field-bolt" />
            </div>
            <div className="ie-field-ring" style={ringStyle}>
              {nodes.map((n) => (
                <button
                  key={`d-${n.id}`}
                  type="button"
                  className={`ie-field-node${n.i === ringIdx && !isOutro ? ' is-on' : ''}`}
                  style={{
                    ['--a' as string]: `${n.i * STEP}deg`,
                    ['--node-hue' as string]: n.hue,
                  }}
                  onClick={() => goTo(n.i)}
                  aria-label={n.title}
                  tabIndex={n.i === ringIdx && !isOutro ? 0 : -1}
                >
                  <span className="ie-field-node-face">
                    <b>{n.num}</b>
                  </span>
                </button>
              ))}
            </div>
            <div className="ie-field-beam" aria-hidden />
          </div>
        </div>

        <div
          className={`ie-field-arena ie-field-arena--mobile${isOutro ? ' is-dim' : ''}`}
          aria-hidden={isOutro}
        >
          <div className="ie-field-ring" style={ringStyle}>
            {nodes.map((n) => (
              <button
                key={`m-${n.id}`}
                type="button"
                className={`ie-field-node${n.i === ringIdx && !isOutro ? ' is-on' : ''}`}
                style={{
                  ['--a' as string]: `${n.i * STEP}deg`,
                  ['--node-hue' as string]: n.hue,
                }}
                onClick={() => goTo(n.i)}
                aria-label={n.title}
                tabIndex={n.i === ringIdx && !isOutro ? 0 : -1}
              >
                <span className="ie-field-node-face">
                  <b>{n.num}</b>
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Paso final: full-bleed "Otro rubro" */}
        <div
          className={`ie-field-outro-bleed${isOutro ? ' is-on' : ''}`}
          aria-hidden={!isOutro}
        >
          <div className="ie-field-outro-bleed-bg" aria-hidden />
          <div className="ie-field-outro-bleed-inner">
            <p className="ie-field-outro-kicker">Sectores</p>
            <h2>¿Otro rubro?</h2>
            <p className="ie-field-outro-copy">
              Si tu operación no encaja en una casilla, lo diseñamos con vos.
            </p>
            <div className="ie-field-outro-actions">
              <a href={DEMO_MAILTO} className="ie-btn ie-btn-primary">
                Contanos el tuyo <ArrowUpRight size={15} />
              </a>
              <Link href="/contacto" className="ie-btn ie-btn-ghost">
                Contacto
              </Link>
            </div>
          </div>
        </div>

        <div className="ie-field-rail" role="tablist" aria-label="Sectores">
          {SECTORS.map((s, i) => (
            <button
              key={s.id}
              type="button"
              className={i === index ? 'is-on' : undefined}
              onClick={() => goTo(i)}
              aria-label={s.title}
              aria-current={i === index ? 'true' : undefined}
            />
          ))}
          <button
            type="button"
            className={isOutro ? 'is-on' : undefined}
            onClick={() => goTo(OUTRO_INDEX)}
            aria-label="Otro rubro"
            aria-current={isOutro ? 'true' : undefined}
          />
        </div>

        {/* Desktop outro (esquina) — mobile usa bleed */}
        <div className={`ie-field-outro ie-field-outro--desk${isOutro ? ' is-on' : ''}`}>
          <p>¿Otro rubro?</p>
          <div className="ie-hero-actions">
            <a href={DEMO_MAILTO} className="ie-btn ie-btn-primary">
              Contanos el tuyo <ArrowUpRight size={15} />
            </a>
            <Link href="/contacto" className="ie-btn ie-btn-ghost">
              Contacto
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

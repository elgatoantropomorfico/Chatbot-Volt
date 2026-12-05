'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowUpRight } from 'lucide-react';
import { MarketingShell } from '@/components/marketing/MarketingShell';
import { DEMO_MAILTO } from '@/components/marketing/constants';
import { VoltSmoothScroll } from '@/components/energy/VoltSmoothScroll';
import { usePrefersReducedMotion } from '@/components/energy/hooks';
import '@/styles/intelligent-energy.css';

gsap.registerPlugin(ScrollTrigger);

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

export default function SectoresPage() {
  return (
    <VoltSmoothScroll>
      <MarketingShell>
        <SectorField />
      </MarketingShell>
    </VoltSmoothScroll>
  );
}

function SectorField() {
  const reduced = usePrefersReducedMotion();
  const root = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const ring = useRef<HTMLDivElement>(null);
  const wheelGate = useRef(false);
  const activeRef = useRef(0);
  const scrollBounds = useRef<{ start: number; end: number }>({ start: 0, end: 0 });
  const detailSwapTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [active, setActive] = useState(0);
  const [displayIndex, setDisplayIndex] = useState(0);
  const [detailPhase, setDetailPhase] = useState<'in' | 'out'>('in');
  const sector = SECTORS[displayIndex];

  const nodes = useMemo(
    () => SECTORS.map((s, i) => ({ ...s, i })),
    [],
  );

  useEffect(() => {
    if (reduced || !root.current || !stage.current || !ring.current) return;

    const ctx = gsap.context(() => {
      const total = SECTORS.length;
      gsap.timeline({
        scrollTrigger: {
          trigger: root.current,
          start: 'top top',
          end: () => `+=${window.innerHeight * (total - 1)}`,
          pin: stage.current,
          scrub: 0.12,
          snap: {
            snapTo: (value: number) => {
              const steps = total - 1;
              return Math.round(value * steps) / steps;
            },
            duration: { min: 0.08, max: 0.22 },
            ease: 'power1.out',
            directional: true,
          },
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onRefresh: (self) => {
            scrollBounds.current = { start: self.start, end: self.end };
          },
          onUpdate: (self) => {
            const steps = total - 1;
            const i = Math.min(total - 1, Math.max(0, Math.round(self.progress * steps)));
            activeRef.current = i;
            setActive((prev) => (prev === i ? prev : i));
          },
        },
      }).to(
        ring.current,
        {
          // Negativo: el nodo activo siempre cae en las 12 (pico del tambor)
          rotate: -360 * (1 - 1 / total),
          ease: 'none',
          duration: total,
        },
        0,
      );

      gsap.to('.ie-field-core-glow', {
        scale: 1.08,
        opacity: 0.9,
        duration: 2.8,
        yoyo: true,
        repeat: -1,
        ease: 'sine.inOut',
      });
    }, root);

    return () => ctx.revert();
  }, [reduced]);

  useEffect(() => {
    if (reduced) return;
    const onWheel = (ev: WheelEvent) => {
      if (!root.current) return;
      const { start, end } = scrollBounds.current;
      const y = window.scrollY;
      const inside = y >= start - 4 && y <= end + 4;
      if (!inside) return;
      if (wheelGate.current) {
        ev.preventDefault();
        return;
      }
      const dir = Math.sign(ev.deltaY);
      if (dir === 0) return;
      const next = Math.min(SECTORS.length - 1, Math.max(0, activeRef.current + dir));
      if (next === activeRef.current) return;
      ev.preventDefault();
      wheelGate.current = true;
      jumpTo(next);
      window.setTimeout(() => {
        wheelGate.current = false;
      }, 360);
    };
    window.addEventListener('wheel', onWheel, { passive: false });
    return () => window.removeEventListener('wheel', onWheel);
  }, [reduced]);

  useEffect(() => {
    if (reduced || !ring.current) return;
    const els = ring.current.querySelectorAll<HTMLElement>('.ie-field-node');
    const sync = () => {
      const raw = gsap.getProperty(ring.current, 'rotate');
      const rot = typeof raw === 'number' ? raw : parseFloat(String(raw)) || 0;
      els.forEach((el) => {
        el.style.setProperty('--counter', `${-rot}deg`);
      });
    };
    gsap.ticker.add(sync);
    return () => gsap.ticker.remove(sync);
  }, [reduced]);

  const jumpTo = (i: number) => {
    if (!root.current) return;
    const st = ScrollTrigger.getAll().find((t) => t.trigger === root.current);
    if (!st) {
      setActive(i);
      return;
    }
    const progress = i / Math.max(1, SECTORS.length - 1);
    const y = st.start + (st.end - st.start) * progress;
    const lenis = (window as unknown as { __voltLenis?: { scrollTo: (v: number, o?: object) => void } })
      .__voltLenis;
    if (lenis) lenis.scrollTo(y, { immediate: false });
    else window.scrollTo({ top: y, behavior: 'smooth' });
  };

  useEffect(() => {
    if (active === displayIndex) return;
    setDetailPhase('out');
    if (detailSwapTimer.current) clearTimeout(detailSwapTimer.current);
    detailSwapTimer.current = setTimeout(() => {
      setDisplayIndex(active);
      setDetailPhase('in');
    }, 120);
    return () => {
      if (detailSwapTimer.current) clearTimeout(detailSwapTimer.current);
    };
  }, [active, displayIndex]);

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
      </div>
    );
  }

  return (
    <div ref={root} className="ie-field">
      <div
        ref={stage}
        className="ie-field-stage"
        style={{ ['--field-hue' as string]: sector.hue, ['--field-hue2' as string]: sector.hue2 }}
      >
        <div className="ie-field-wash" aria-hidden />
        <div className="ie-field-grid" aria-hidden />

        <header className="ie-field-intro">
          <p className="ie-kicker">Sectores</p>
          <h1 className="ie-field-intro-title">
            Operamos donde
            <br />
            <em>duele el tiempo</em>
          </h1>
        </header>

        <div className="ie-field-shade" aria-hidden />

        <div className="ie-field-body">
          <div className={`ie-field-detail ${detailPhase === 'out' ? 'is-out' : 'is-in'}`}>
            <span className="ie-field-num" aria-hidden>
              {sector.num}
            </span>
            <p className="ie-field-tag">{sector.tag}</p>
            <h2>
              <span className="ie-field-watermark" aria-hidden>
                {sector.num}
              </span>
              {sector.title}
            </h2>
            <p className="ie-field-desc">{sector.desc}</p>
            <ul className="ie-field-points">
              {sector.points.map((p) => (
                <li key={p}>{p}</li>
              ))}
            </ul>
          </div>

          <div className="ie-field-arena">
            <div className="ie-field-core" aria-hidden>
              <span className="ie-field-core-glow" />
              <span className="ie-field-core-ring" />
              <span className="ie-field-core-ring ie-field-core-ring--2" />
              <img src="/logo_real_volt.svg" alt="" width={42} height={42} className="ie-field-bolt" />
            </div>

            <div ref={ring} className="ie-field-ring">
              {nodes.map((n) => (
                <button
                  key={n.id}
                  type="button"
                  className={`ie-field-node${n.i === active ? ' is-on' : ''}`}
                  style={{
                    ['--a' as string]: `${(n.i / SECTORS.length) * 360}deg`,
                    ['--node-hue' as string]: n.hue,
                  }}
                  onClick={() => jumpTo(n.i)}
                  aria-label={n.title}
                  aria-current={n.i === active ? 'true' : undefined}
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

        <div className="ie-field-rail" aria-hidden>
          {SECTORS.map((s, i) => (
            <button
              key={s.id}
              type="button"
              className={i === active ? 'is-on' : undefined}
              onClick={() => jumpTo(i)}
              aria-label={s.title}
            />
          ))}
        </div>

        <div className="ie-field-outro">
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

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
  scene: 'pulse' | 'orbit' | 'grid' | 'stack' | 'funnel';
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
    scene: 'pulse',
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
    scene: 'orbit',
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
    scene: 'grid',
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
    scene: 'stack',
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
    scene: 'funnel',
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
  const [active, setActive] = useState(0);
  const sector = SECTORS[active];

  const nodes = useMemo(
    () =>
      SECTORS.map((s, i) => {
        const a = (i / SECTORS.length) * Math.PI * 2 - Math.PI / 2;
        return { ...s, a, i };
      }),
    [],
  );

  useEffect(() => {
    if (reduced || !root.current || !stage.current || !ring.current) return;

    const ctx = gsap.context(() => {
      const total = SECTORS.length;
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: root.current,
          start: 'top top',
          end: () => `+=${window.innerHeight * total * 1.05}`,
          pin: stage.current,
          scrub: 0.7,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            const i = Math.min(total - 1, Math.floor(self.progress * total + 0.001));
            setActive((prev) => (prev === i ? prev : i));
          },
        },
      });

      // Rotate the constellation as you scroll
      tl.to(
        ring.current,
        {
          rotate: 360 * (1 - 1 / total),
          ease: 'none',
          duration: total,
        },
        0,
      );

      // Subtle breathing of the core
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

  // Counter-rotate labels so text stays upright while ring spins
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
    const progress = (i + 0.15) / SECTORS.length;
    const y = st.start + (st.end - st.start) * progress;
    window.scrollTo({ top: y, behavior: 'smooth' });
  };

  if (reduced) {
    return (
      <div className="ie-field ie-field--reduced">
        <header className="ie-field-intro">
          <p className="ie-kicker">Sectores</p>
          <h1>Dónde la energía trabaja</h1>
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
      <div ref={stage} className="ie-field-stage" style={{ ['--field-hue' as string]: sector.hue, ['--field-hue2' as string]: sector.hue2 }}>
        <div className="ie-field-wash" aria-hidden />
        <div className="ie-field-grid" aria-hidden />

        <header className="ie-field-intro">
          <p className="ie-kicker">Sectores</p>
          <h1>
            Operamos donde
            <br />
            <em>duele el tiempo</em>
          </h1>
        </header>

        <div className="ie-field-arena">
          <div className="ie-field-core" aria-hidden>
            <span className="ie-field-core-glow" />
            <span className="ie-field-core-ring" />
            <span className="ie-field-core-ring ie-field-core-ring--2" />
            <strong>volt</strong>
          </div>

          <div ref={ring} className="ie-field-ring">
            {nodes.map((n) => (
              <button
                key={n.id}
                type="button"
                className={`ie-field-node${n.i === active ? ' is-on' : ''}`}
                style={{ ['--a' as string]: `${(n.i / SECTORS.length) * 360}deg` }}
                onClick={() => jumpTo(n.i)}
                aria-label={n.title}
                aria-current={n.i === active ? 'true' : undefined}
              >
                <span className="ie-field-node-face">
                  <b>{n.num}</b>
                  <small>{n.tag}</small>
                </span>
              </button>
            ))}
          </div>

          <div className="ie-field-beam" aria-hidden />
        </div>

        <div className="ie-field-detail" key={sector.id}>
          <div className="ie-field-detail-copy">
            <span className="ie-field-num">{sector.num}</span>
            <p className="ie-field-tag">{sector.tag}</p>
            <h2>{sector.title}</h2>
            <p className="ie-field-desc">{sector.desc}</p>
            <ul className="ie-field-points">
              {sector.points.map((p) => (
                <li key={p}>{p}</li>
              ))}
            </ul>
          </div>
          <div className="ie-field-scene" aria-hidden>
            <SectorScene type={sector.scene} hue={sector.hue} hue2={sector.hue2} />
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

function SectorScene({
  type,
  hue,
  hue2,
}: {
  type: Sector['scene'];
  hue: string;
  hue2: string;
}) {
  if (type === 'pulse') {
    return (
      <svg className="ie-scene ie-scene--pulse" viewBox="0 0 320 180" fill="none">
        <path
          className="ie-scene-line"
          d="M0 90 H60 L78 40 L100 140 L122 70 L140 90 H320"
          stroke={hue}
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle className="ie-scene-dot" cx="100" cy="140" r="5" fill={hue2} />
        <circle className="ie-scene-halo" cx="160" cy="90" r="48" stroke={hue} />
      </svg>
    );
  }
  if (type === 'orbit') {
    return (
      <svg className="ie-scene ie-scene--orbit" viewBox="0 0 320 180" fill="none">
        <ellipse className="ie-scene-halo" cx="160" cy="90" rx="110" ry="42" stroke={hue} />
        <ellipse className="ie-scene-halo" cx="160" cy="90" rx="70" ry="70" stroke={hue2} opacity="0.5" />
        <circle className="ie-scene-dot ie-scene-dot--a" cx="270" cy="90" r="7" fill={hue} />
        <circle className="ie-scene-dot ie-scene-dot--b" cx="160" cy="20" r="5" fill={hue2} />
        <circle className="ie-scene-dot ie-scene-dot--c" cx="90" cy="130" r="6" fill={hue} />
        <circle cx="160" cy="90" r="14" fill={hue} opacity="0.85" />
      </svg>
    );
  }
  if (type === 'grid') {
    return (
      <svg className="ie-scene ie-scene--grid" viewBox="0 0 320 180" fill="none">
        {[40, 90, 140].map((y) => (
          <path key={y} d={`M40 ${y} H280`} stroke={hue} strokeOpacity="0.25" />
        ))}
        {[80, 160, 240].map((x) => (
          <path key={x} d={`M${x} 30 V160`} stroke={hue2} strokeOpacity="0.2" />
        ))}
        <rect className="ie-scene-block" x="110" y="55" width="70" height="90" rx="8" stroke={hue} fill={`${hue}22`} />
        <rect className="ie-scene-block ie-scene-block--2" x="190" y="85" width="50" height="60" rx="8" stroke={hue2} fill={`${hue2}18`} />
      </svg>
    );
  }
  if (type === 'stack') {
    return (
      <svg className="ie-scene ie-scene--stack" viewBox="0 0 320 180" fill="none">
        <rect className="ie-scene-card" x="70" y="40" width="180" height="44" rx="12" fill={`${hue}33`} stroke={hue} />
        <rect className="ie-scene-card ie-scene-card--2" x="90" y="70" width="180" height="44" rx="12" fill={`${hue2}28`} stroke={hue2} />
        <rect className="ie-scene-card ie-scene-card--3" x="110" y="100" width="180" height="44" rx="12" fill={`${hue}22`} stroke={hue} />
      </svg>
    );
  }
  return (
    <svg className="ie-scene ie-scene--funnel" viewBox="0 0 320 180" fill="none">
      <path
        className="ie-scene-funnel"
        d="M50 30 H270 L200 90 H120 Z"
        fill={`${hue}22`}
        stroke={hue}
        strokeWidth="1.6"
      />
      <path d="M120 90 H200 L175 150 H145 Z" fill={`${hue2}28`} stroke={hue2} strokeWidth="1.6" />
      <circle className="ie-scene-dot" cx="160" cy="165" r="6" fill={hue} />
    </svg>
  );
}

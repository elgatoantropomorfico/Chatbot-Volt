'use client';

import { useEffect, useRef, useState } from 'react';
import type { LiquidArchSurgeApi } from './energy/liquid-arch/VoltLiquidArch';
import Link from 'next/link';
import { ArrowUpRight, Menu, PanelRightClose } from 'lucide-react';
import {
  DEMO_MAILTO,
  NAV_LINKS,
  PLATFORM_LOGIN,
  SOLUTION_LINKS,
} from './marketing/constants';
import { PRODUCT_LINKS } from './marketing/products';
import { ProductsNavDropdown } from './marketing/ProductsNavDropdown';
import { VoltMagneticButton } from './energy/VoltMagneticButton';
import { VoltSmoothScroll } from './energy/VoltSmoothScroll';
import { VoltSlotWord } from './energy/VoltSlotWord';
import { HeroEnergyScene } from './energy/scenes';
import '@/styles/intelligent-energy.css';

const SOLUTIONS = [
  {
    href: '/chatbot-inteligente',
    title: 'Chatbot inteligente',
    concept: 'Ventas y atención',
    tags: ['WhatsApp 24/7', 'Captura de leads', 'Respuestas en segundos'],
    video: '/media/forces/chatbot',
    cover: '/media/forces/chatbot-cover.jpg',
  },
  {
    href: '/integraciones-meta',
    title: 'Integraciones Meta',
    concept: 'Canales oficiales',
    tags: ['WhatsApp', 'Instagram', 'Facebook'],
    video: '/media/forces/meta',
    cover: '/media/forces/meta-cover.png',
  },
  {
    href: '/automatizacion-turnos-consultas',
    title: 'Turnos y casos',
    concept: 'Reservas y tickets',
    tags: ['Agenda automática', 'Recordatorios', 'Derivación'],
    video: '/media/forces/turnos',
    cover: '/media/forces/turnos-cover.jpg',
  },
  {
    href: '/desarrollo-software-medida',
    title: 'Software a medida',
    concept: 'Plataformas propias',
    tags: ['A tu operación', 'Integrado', 'Escalable'],
    video: '/media/forces/medida',
    cover: '/media/forces/medida-cover.jpg',
  },
];

const PROOFS = [
  { value: '24/7', label: 'Atención continua sin saturación operativa' },
  { value: 'Meta', label: 'Canales oficiales conectados a tu stack' },
  { value: 'CRM', label: 'Leads sincronizados cuando están listos' },
  { value: 'Custom', label: 'Software a medida cuando lo genérico no alcanza' },
  { value: 'WhatsApp', label: 'Respuestas en segundos en el canal donde ya te escriben' },
  { value: 'Turnos', label: 'Reservas, confirmaciones y recordatorios sin fricción' },
  { value: 'Leads', label: 'Calificación automática y derivación al equipo correcto' },
  { value: 'Ops', label: 'Menos tareas repetitivas, más foco en cerrar' },
  { value: 'Omni', label: 'Instagram, Facebook y WhatsApp en un solo flujo' },
  { value: 'Data', label: 'Métricas claras de conversación y conversión' },
];

export default function LandingPage() {
  return (
    <VoltSmoothScroll>
      <div className="ie">
        <div className="ie-mesh" aria-hidden />
        <div className="ie-atmosphere" aria-hidden />
        <div className="ie-mesh-fade" aria-hidden />
        <div className="ie-frame" aria-hidden />
        <EnergyNav />
        <Hero />
        <Solutions />
        <ProofStrip />
        <FinalCTA />
        <div className="ie-ticker" aria-hidden>
          <span>Volt AI Agents © · Intelligent Energy · Automatización · Integraciones · Software</span>
          <span>Volt AI Agents © · Intelligent Energy · Automatización · Integraciones · Software</span>
        </div>
        <EnergyFooter />
      </div>
    </VoltSmoothScroll>
  );
}

function EnergyNav() {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [open]);

  return (
    <>
      <div className="ie-nav-shell">
        <header className="ie-nav">
          <Link href="/" className="ie-brand">
            <img src="/logo_real_volt.svg" alt="" className="ie-brand-mark" width={18} height={18} />
            volt
          </Link>
          <div className="ie-nav-links">
            <Link href="#soluciones">Soluciones</Link>
            <ProductsNavDropdown />
            <Link href="/sectores">Sectores</Link>
            <Link href="/casos-de-uso">Casos</Link>
            <Link href="/contacto">Contacto</Link>
          </div>
          <a href={PLATFORM_LOGIN} className="ie-nav-cta">
            Acceder
          </a>
        </header>
        <button
          type="button"
          className={`ie-burger${open ? ' is-open' : ''}`}
          aria-label={open ? 'Contraer menú' : 'Abrir menú'}
          aria-expanded={open}
          onClick={() => setOpen((v) => !v)}
        >
          {open ? <PanelRightClose size={18} strokeWidth={1.5} /> : <Menu size={18} />}
        </button>
      </div>

      <div className={`ie-sidebar${open ? ' is-open' : ''}`} aria-hidden={!open}>
        <button
          type="button"
          className="ie-sidebar-scrim"
          aria-label="Cerrar menú"
          onClick={() => setOpen(false)}
        />
        <aside className="ie-sidebar-panel">
          <div className="ie-sidebar-top">
            <p className="ie-sidebar-label">Menú</p>
          </div>
          <nav className="ie-sidebar-nav">
            <Link href="#soluciones" onClick={() => setOpen(false)}>
              Soluciones
            </Link>
            <p className="ie-sidebar-label" style={{ marginTop: 8 }}>
              Productos
            </p>
            {PRODUCT_LINKS.map((p) => (
              <a
                key={p.productUrl}
                href={p.productUrl}
                className="ie-sidebar-sub"
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setOpen(false)}
              >
                {p.label}
              </a>
            ))}
            {NAV_LINKS.filter((l) => l.href !== '/').map((l) => (
              <Link key={l.href} href={l.href} onClick={() => setOpen(false)}>
                {l.label}
              </Link>
            ))}
            {SOLUTION_LINKS.map((s) => (
              <Link key={s.href} href={s.href} onClick={() => setOpen(false)}>
                {s.label}
              </Link>
            ))}
          </nav>
          <a
            href={PLATFORM_LOGIN}
            className="ie-sidebar-cta"
            onClick={() => setOpen(false)}
          >
            Acceder
          </a>
        </aside>
      </div>
    </>
  );
}

function Hero() {
  const surgeApiRef = useRef<LiquidArchSurgeApi | null>(null);
  const inside = useRef(false);

  return (
    <section
      className="ie-hero"
      onPointerEnter={() => {
        if (inside.current) return;
        inside.current = true;
        surgeApiRef.current?.pulse();
      }}
      onPointerLeave={() => {
        inside.current = false;
      }}
    >
      <HeroEnergyScene surgeApiRef={surgeApiRef} />
      <div className="ie-hero-veil" aria-hidden />
      <div className="ie-hero-copy">
        <div className="ie-hero-lead">
          <div className="ie-kicker">Join the energy</div>
          <h1 className="ie-hero-title">
            Intelligent <VoltSlotWord />
          </h1>
        </div>
        <div className="ie-hero-follow">
          <p className="ie-hero-sub">Inteligencia que pone tu operación en movimiento.</p>
          <div className="ie-hero-actions">
            <a href={DEMO_MAILTO} className="ie-btn ie-btn-iris">
              Agendar una demo <ArrowUpRight size={15} />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}

function Solutions() {
  return (
    <section className="ie-solutions-wrap" id="soluciones">
      <div className="ie-section-label">Soluciones</div>
      <h2 className="ie-section-title">Cuatro fuerzas.</h2>
      <div className="ie-solutions">
        {SOLUTIONS.map((s, i) => (
          <ForceCard key={s.href} solution={s} index={i} />
        ))}
      </div>
      <div className="ie-solutions-iris" aria-hidden />
    </section>
  );
}

const FORCE_CLIP_SEC = 2.5;

function ForceCard({
  solution: s,
  index,
}: {
  solution: (typeof SOLUTIONS)[number];
  index: number;
}) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const cardRef = useRef<HTMLAnchorElement>(null);
  const armed = useRef(false);
  const [isMobile, setIsMobile] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 980px)');
    const update = () => setIsMobile(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  const ensureSrc = () => {
    const v = videoRef.current;
    if (!v || armed.current) return;
    armed.current = true;
    // Fuentes on-demand: evita 4 downloads en paralelo al montar
    if (!v.querySelector('source')) {
      const webm = document.createElement('source');
      webm.src = `${s.video}.webm`;
      webm.type = 'video/webm';
      const mp4 = document.createElement('source');
      mp4.src = `${s.video}.mp4`;
      mp4.type = 'video/mp4';
      v.appendChild(webm);
      v.appendChild(mp4);
    }
    v.load();
  };

  const playClip = () => {
    const v = videoRef.current;
    if (!v) return;
    ensureSrc();
    if (!isMobile) v.currentTime = 0;
    const go = () => void v.play().catch(() => undefined);
    if (v.readyState >= 2) go();
    else v.addEventListener('canplay', go, { once: true });
  };

  const stopClip = () => {
    if (isMobile) return;
    const v = videoRef.current;
    if (!v) return;
    v.pause();
    v.currentTime = 0;
  };

  // Desktop + mobile: precarga al acercarse. Mobile además autoplay al entrar.
  useEffect(() => {
    const el = cardRef.current;
    const v = videoRef.current;
    if (!el || !v || typeof IntersectionObserver === 'undefined') return;

    const warm = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) ensureSrc();
      },
      { rootMargin: '280px 0px', threshold: 0.01 },
    );
    warm.observe(el);

    let playIo: IntersectionObserver | undefined;
    if (isMobile) {
      playIo = new IntersectionObserver(
        ([entry]) => {
          if (entry.isIntersecting) {
            ensureSrc();
            const go = () => void v.play().catch(() => undefined);
            if (v.readyState >= 2) go();
            else v.addEventListener('canplay', go, { once: true });
          } else {
            v.pause();
          }
        },
        { threshold: 0.12, rootMargin: '40px 0px' },
      );
      playIo.observe(el);
    }

    return () => {
      warm.disconnect();
      playIo?.disconnect();
    };
  }, [isMobile, s.video]);

  return (
    <Link
      ref={cardRef}
      href={s.href}
      className={`ie-glass-card ie-glass-card--cover${isMobile ? ' is-mobile-play' : ''}${ready ? ' is-video-ready' : ''}`}
      onPointerEnter={playClip}
      onPointerLeave={stopClip}
    >
      <img className="ie-glass-cover" src={s.cover} alt="" aria-hidden loading="lazy" />
      <video
        ref={videoRef}
        className="ie-glass-video"
        muted
        playsInline
        loop
        preload="metadata"
        poster={s.cover}
        aria-hidden
        onLoadedData={() => setReady(true)}
        onCanPlay={() => setReady(true)}
        onTimeUpdate={(e) => {
          if (isMobile) return;
          const v = e.currentTarget;
          if (v.currentTime >= FORCE_CLIP_SEC) v.currentTime = 0;
        }}
      />
      <span className="ie-glass-video-shade" aria-hidden />
      <span className="ie-glass-badge">{String(index + 1).padStart(2, '0')}</span>
      <span className="ie-glass-foot">
        <span className="ie-card-concept">{s.concept}</span>
        <h3>{s.title}</h3>
        <ul className="ie-glass-tags">
          {s.tags.map((t) => (
            <li key={t}>{t}</li>
          ))}
        </ul>
      </span>
    </Link>
  );
}

function ProofStrip() {
  const loop = [...PROOFS, ...PROOFS];
  return (
    <section className="ie-proof">
      <div className="ie-proof-head">
        <h2>Qué cambia en tu operación</h2>
        <Link
          href="/casos-de-uso"
          style={{
            color: 'var(--ie-violet-soft)',
            fontSize: 12,
            fontWeight: 600,
            letterSpacing: '0.08em',
            textTransform: 'uppercase',
          }}
        >
          Ver casos
        </Link>
      </div>
      <div className="ie-proof-marquee">
        <div className="ie-proof-track ie-proof-track--marquee">
          {loop.map((p, i) => (
            <article key={`${p.value}-${i}`} className="ie-proof-card">
              <strong>{p.value}</strong>
              <span>{p.label}</span>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

function FinalCTA() {
  return (
    <section className="ie-cta">
      <h2>Llevémoslo a tu empresa</h2>
      <p>
        Contanos cómo operás hoy. Diseñamos el agente, los canales y el sistema para que tu
        empresa gane tiempo — y oportunidades.
      </p>
      <div className="ie-hero-actions">
        <VoltMagneticButton href={DEMO_MAILTO} className="ie-btn ie-btn-primary">
          Agendar una demo <ArrowUpRight size={15} />
        </VoltMagneticButton>
        <Link href="/contacto" className="ie-btn ie-btn-ghost">
          Contacto
        </Link>
      </div>
    </section>
  );
}

function EnergyFooter() {
  return (
    <footer className="ie-footer">
      <div>
        <strong>Volt</strong>
        <p>IA y automatización para empresas.</p>
        <p style={{ marginTop: 8 }}>Corrientes, Argentina</p>
      </div>
      <div className="col">
        <strong>Site</strong>
        {NAV_LINKS.map((l) => (
          <Link key={l.href} href={l.href}>
            {l.label}
          </Link>
        ))}
      </div>
      <div className="col">
        <strong>Productos</strong>
        {PRODUCT_LINKS.map((p) => (
          <a key={p.productUrl} href={p.productUrl} target="_blank" rel="noopener noreferrer">
            {p.label}
          </a>
        ))}
      </div>
      <div className="col">
        <strong>Legal</strong>
        <Link href="/privacy">Privacidad</Link>
        <span>CUIT 20-39196909-5</span>
        <a href="mailto:pradoignacio.utn@icloud.com">pradoignacio.utn@icloud.com</a>
      </div>
    </footer>
  );
}

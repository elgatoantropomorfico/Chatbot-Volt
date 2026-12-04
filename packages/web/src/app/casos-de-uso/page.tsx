'use client';

import Link from 'next/link';
import {
  ArrowUpRight,
  Bell,
  CalendarDays,
  MessageCircle,
  Share2,
  Sparkles,
  Ticket,
  Workflow,
  Zap,
} from 'lucide-react';
import { MarketingShell } from '@/components/marketing/MarketingShell';
import { DEMO_MAILTO } from '@/components/marketing/constants';
import { FinalCTA } from '@/components/marketing/ui';

const PRACTICE_LIST = [
  'Atención comercial 24/7',
  'Calificación de leads',
  'WhatsApp + Instagram unificados',
  'Reservas y confirmaciones',
  'Recordatorios automáticos',
  'Tickets y derivación',
  'Sincronización con CRM',
  'Software a medida',
] as const;

const TURNO_ICONS = [
  { Icon: CalendarDays, glow: true },
  { Icon: Ticket, glow: false },
  { Icon: Bell, glow: false },
  { Icon: Workflow, glow: false },
  { Icon: Share2, glow: false },
  { Icon: Sparkles, glow: false },
] as const;

export default function CasosDeUsoPage() {
  return (
    <MarketingShell>
      <section className="ie-bento-page">
        <header className="ie-bento-intro">
          <p className="ie-section-label">Casos de uso</p>
          <h1 className="ie-bento-title">Cómo usan Volt en la práctica</h1>
          <p className="ie-bento-sub">
            Ejemplos concretos por línea de solución. Cada caso se adapta a tu operación, canales y
            sistemas.
          </p>
        </header>

        <div className="ie-bento">
          {/* Left column */}
          <Link href="/chatbot-inteligente" className="ie-bento-card ie-bento-card--wave">
            <span className="ie-bento-kicker">Ventas y atención</span>
            <h2>Chatbot que vende y responde</h2>
            <p>Leads, consultas y seguimiento sin saturar al equipo.</p>
            <svg className="ie-bento-wave" viewBox="0 0 320 90" preserveAspectRatio="none" aria-hidden>
              <defs>
                <linearGradient id="ieWaveGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#ff7a3d" />
                  <stop offset="55%" stopColor="#e879f9" />
                  <stop offset="100%" stopColor="#a78bfa" />
                </linearGradient>
                <filter id="ieWaveGlow" x="-20%" y="-40%" width="140%" height="180%">
                  <feGaussianBlur stdDeviation="3.5" result="b" />
                  <feMerge>
                    <feMergeNode in="b" />
                    <feMergeNode in="SourceGraphic" />
                  </feMerge>
                </filter>
              </defs>
              <path
                d="M0 58 C42 54 58 32 92 38 C128 45 148 66 182 56 C214 47 238 24 274 32 C296 38 310 50 320 46"
                fill="none"
                stroke="url(#ieWaveGrad)"
                strokeWidth="2.5"
                filter="url(#ieWaveGlow)"
                strokeLinecap="round"
              >
                <animate
                  attributeName="d"
                  dur="6.5s"
                  repeatCount="indefinite"
                  calcMode="spline"
                  keyTimes="0;0.5;1"
                  keySplines="0.37 0 0.63 1;0.37 0 0.63 1"
                  values="
                    M0 58 C42 54 58 32 92 38 C128 45 148 66 182 56 C214 47 238 24 274 32 C296 38 310 50 320 46;
                    M0 54 C40 60 60 26 94 34 C132 44 150 62 178 60 C216 56 242 22 276 30 C296 36 312 46 320 42;
                    M0 58 C42 54 58 32 92 38 C128 45 148 66 182 56 C214 47 238 24 274 32 C296 38 310 50 320 46
                  "
                />
              </path>
            </svg>
          </Link>

          <Link href="/integraciones-meta" className="ie-bento-card ie-bento-card--pulse">
            <span className="ie-bento-kicker">Canales oficiales</span>
            <h2>Meta en un solo flujo</h2>
            <div className="ie-bento-pulse" aria-hidden>
              <span />
              <span />
              <span />
              <MessageCircle size={28} strokeWidth={1.5} />
            </div>
          </Link>

          {/* Center tall */}
          <article className="ie-bento-card ie-bento-card--list">
            <div className="ie-bento-list-head">
              <div>
                <span className="ie-bento-kicker">En operación</span>
                <h2>Lo que automatizamos primero</h2>
              </div>
              <span className="ie-bento-bolt" aria-hidden>
                <Zap size={16} />
              </span>
            </div>
            <ul className="ie-bento-list">
              {PRACTICE_LIST.map((item, i) => (
                <li key={item}>
                  <span className="ie-bento-pill">{item}</span>
                  <span className="ie-bento-num">{String(i + 1).padStart(2, '0')}</span>
                </li>
              ))}
            </ul>
          </article>

          {/* Right column */}
          <Link href="/automatizacion-turnos-consultas" className="ie-bento-card ie-bento-card--icons">
            <div className="ie-bento-icon-row" aria-hidden>
              {TURNO_ICONS.map(({ Icon, glow }, i) => (
                <span key={i} className={`ie-bento-ico${glow ? ' is-glow' : ''}`}>
                  <Icon size={16} strokeWidth={1.6} />
                </span>
              ))}
            </div>
            <span className="ie-bento-kicker">Reservas y tickets</span>
            <h2>Turnos, casos y derivación</h2>
            <p>Agenda, recordatorios y clasificación sin trabajo manual.</p>
          </Link>

          <a href={DEMO_MAILTO} className="ie-bento-card ie-bento-card--cta">
            <div className="ie-bento-cta-top">
              <span className="ie-bento-avatars" aria-hidden>
                <span />
                <span />
              </span>
              <span className="ie-bento-toggle" aria-hidden>
                <span />
              </span>
            </div>
            <h2>
              Más automatización.
              <br />
              Más oportunidades.
            </h2>
            <span className="ie-bento-cta-link">
              Agendar una demo <ArrowUpRight size={16} />
            </span>
          </a>
        </div>

        <div className="ie-bento-foot">
          <p className="ie-bento-foot-lead">Operás.</p>
          <p className="ie-bento-foot-tag">Nuestra lógica es simple</p>
        </div>

        <div className="ie-bento-links">
          <Link href="/desarrollo-software-medida" className="ie-btn ie-btn-ghost">
            Software a medida
          </Link>
          <Link href="/chatbot-inteligente" className="ie-btn ie-btn-ghost">
            Chatbot
          </Link>
          <Link href="/integraciones-meta" className="ie-btn ie-btn-ghost">
            Meta
          </Link>
          <Link href="/automatizacion-turnos-consultas" className="ie-btn ie-btn-ghost">
            Turnos
          </Link>
        </div>
      </section>

      <FinalCTA
        title="Quiero implementar IA en mi empresa"
        subtitle="Contanos tu caso y te proponemos la combinación de soluciones que mejor encaje."
        buttonLabel="Hablar con un especialista"
        buttonHref={DEMO_MAILTO}
      />
    </MarketingShell>
  );
}

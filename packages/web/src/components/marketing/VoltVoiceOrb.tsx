'use client';

import { useEffect, useMemo, useState } from 'react';
import {
  CalendarDays,
  Code2,
  Database,
  Facebook,
  Instagram,
  Mic,
  Square,
  Workflow,
} from 'lucide-react';
import type { HeroVisualType } from './visuals';

type LiveVariant = Extract<HeroVisualType, 'chat' | 'meta' | 'turnos' | 'software'>;

export function VoltVoiceOrb({ variant = 'chat' }: { variant?: LiveVariant }) {
  if (variant === 'meta') return <MetaConnectStage />;
  if (variant === 'software') return <CodeStage />;
  return <VoiceChatStage variant={variant === 'turnos' ? 'turnos' : 'chat'} />;
}

/* ── Chat / Turnos: voz ── */
function VoiceChatStage({ variant }: { variant: 'chat' | 'turnos' }) {
  const isTurnos = variant === 'turnos';
  const greeting = isTurnos
    ? 'Turno confirmado. ¿Querés reprogramar o consultar?'
    : 'Hola, estoy aquí para ayudarte en lo que necesites.';
  const IdleIcon = isTurnos ? CalendarDays : Mic;
  const [live, setLive] = useState(false);
  const [typed, setTyped] = useState('');

  useEffect(() => {
    if (!live) {
      setTyped('');
      return;
    }
    setTyped('');
    let i = 0;
    const id = window.setInterval(() => {
      i += 1;
      setTyped(greeting.slice(0, i));
      if (i >= greeting.length) window.clearInterval(id);
    }, 28);
    return () => window.clearInterval(id);
  }, [live, greeting]);

  return (
    <div className={`ie-voice ie-voice--${variant}${live ? ' is-live' : ''}`}>
      <p className={`ie-voice-line${live ? ' is-on' : ''}`} aria-live="polite">
        {live ? typed : '\u00a0'}
      </p>
      <div className="ie-voice-core">
        <div className="ie-voice-aurora" aria-hidden>
          <span className="ie-voice-blob ie-voice-blob--a" />
          <span className="ie-voice-blob ie-voice-blob--b" />
          <span className="ie-voice-blob ie-voice-blob--c" />
        </div>
        <span className="ie-voice-ring" aria-hidden />
        <span className="ie-voice-ring ie-voice-ring--2" aria-hidden />
        <button
          type="button"
          className="ie-voice-orb"
          aria-pressed={live}
          aria-label={live ? 'Detener' : isTurnos ? 'Activar turnos' : 'Activar voz'}
          onClick={() => setLive((v) => !v)}
        >
          {live ? (
            <Square size={18} strokeWidth={1.75} fill="currentColor" />
          ) : (
            <IdleIcon size={22} strokeWidth={1.75} />
          )}
        </button>
      </div>
      <p className="ie-voice-hint">{live ? 'Tocá para cerrar' : isTurnos ? 'Tocá para agendar' : 'Tocá para hablar'}</p>
    </div>
  );
}

/* ── Meta: nodos que convergen ── */
const META_NODES = [
  { id: 'wa', label: 'WhatsApp', Icon: WhatsAppGlyph, angle: -90 },
  { id: 'ig', label: 'Instagram', Icon: Instagram, angle: -18 },
  { id: 'fb', label: 'Facebook', Icon: Facebook, angle: 54 },
  { id: 'crm', label: 'CRM', Icon: Database, angle: 126 },
  { id: 'flow', label: 'Flows', Icon: Workflow, angle: 198 },
] as const;

function MetaConnectStage() {
  const [live, setLive] = useState(false);

  return (
    <div className={`ie-meta${live ? ' is-live' : ''}`}>
      <p className={`ie-meta-status${live ? ' is-on' : ''}`} aria-live="polite">
        {live ? 'Interconexión exitosa' : '\u00a0'}
      </p>

      <div className="ie-meta-stage">
        <svg className="ie-meta-links" viewBox="0 0 240 240" aria-hidden>
          {META_NODES.map((n) => {
            const r = 78;
            const rad = (n.angle * Math.PI) / 180;
            const x = 120 + Math.sin(rad) * r;
            const y = 120 - Math.cos(rad) * r;
            return (
              <line
                key={n.id}
                className="ie-meta-link"
                x1={x}
                y1={y}
                x2="120"
                y2="120"
              />
            );
          })}
        </svg>

        {META_NODES.map((n) => (
          <span
            key={n.id}
            className="ie-meta-node"
            style={{ ['--a' as string]: `${n.angle}deg` }}
            title={n.label}
          >
            <n.Icon size={15} strokeWidth={1.7} />
          </span>
        ))}

        <button
          type="button"
          className="ie-meta-orb"
          aria-pressed={live}
          aria-label={live ? 'Cerrar integración' : 'Activar integración Meta'}
          onClick={() => setLive((v) => !v)}
        >
          <MetaGlyph />
        </button>
      </div>

      <p className="ie-voice-hint">{live ? 'Tocá para cerrar' : 'Tocá para conectar'}</p>
    </div>
  );
}

function MetaGlyph() {
  return (
    <img
      src="/media/meta-infinity.svg"
      alt=""
      width={34}
      height={23}
      className="ie-meta-glyph"
      draggable={false}
    />
  );
}

function WhatsAppGlyph({ size = 15, strokeWidth = 1.7 }: { size?: number; strokeWidth?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        d="M20 11.5a8.5 8.5 0 0 1-12.7 7.3L4 20l1.3-3.2A8.5 8.5 0 1 1 20 11.5Z"
        stroke="currentColor"
        strokeWidth={strokeWidth}
        strokeLinejoin="round"
      />
      <path
        d="M9.2 9.6c.3-.5.5-.5.8-.5h.6c.2 0 .4.1.5.4l.7 1.7c.1.2 0 .4-.1.6l-.4.5c-.1.2-.1.4 0 .6.4.7 1.1 1.4 1.9 1.9.2.1.4.1.6 0l.5-.4c.2-.1.4-.2.6-.1l1.7.7c.3.1.4.3.4.5v.6c0 .3 0 .5-.5.8-.4.3-1 .4-1.6.3-2.7-.4-5.1-2.2-6.6-4.7-.3-.6-.5-1.3-.4-2 .1-.6.3-1.1.5-1.4Z"
        fill="currentColor"
      />
    </svg>
  );
}

/* ── Software: terminal que codea ── */
const CODE_LINES = [
  { t: 'kw', v: 'export' },
  { t: 'kw', v: ' function' },
  { t: 'fn', v: ' buildVolt' },
  { t: 'plain', v: '() {' },
  { t: 'nl', v: '' },
  { t: 'plain', v: '  ' },
  { t: 'kw', v: 'const' },
  { t: 'plain', v: ' ops = ' },
  { t: 'str', v: '"a medida"' },
  { t: 'plain', v: ';' },
  { t: 'nl', v: '' },
  { t: 'plain', v: '  ' },
  { t: 'kw', v: 'return' },
  { t: 'plain', v: ' integrate(ops);' },
  { t: 'nl', v: '' },
  { t: 'plain', v: '}' },
] as const;

function CodeStage() {
  const [live, setLive] = useState(false);
  const [chars, setChars] = useState(0);
  const flat = useMemo(
    () => CODE_LINES.map((p) => (p.t === 'nl' ? '\n' : p.v)).join(''),
    [],
  );

  useEffect(() => {
    if (!live) {
      setChars(0);
      return;
    }
    setChars(0);
    let i = 0;
    const id = window.setInterval(() => {
      i += 1;
      setChars(i);
      if (i >= flat.length) window.clearInterval(id);
    }, 22);
    return () => window.clearInterval(id);
  }, [live, flat.length]);

  let remaining = chars;
  const rendered = CODE_LINES.map((part, idx) => {
    if (remaining <= 0) return null;
    if (part.t === 'nl') {
      remaining -= 1;
      return <br key={idx} />;
    }
    const slice = part.v.slice(0, remaining);
    remaining -= slice.length;
    return (
      <span key={idx} className={`ie-code-tok ie-code-tok--${part.t}`}>
        {slice}
      </span>
    );
  });

  return (
    <div className={`ie-code${live ? ' is-live' : ''}`}>
      <div className={`ie-code-panel${live ? ' is-on' : ''}`} aria-hidden={!live}>
        <div className="ie-code-chrome">
          <span />
          <span />
          <span />
          <em>volt.app.ts</em>
        </div>
        <pre className="ie-code-pre">
          <code>
            {rendered}
            {live && chars < flat.length ? <span className="ie-code-caret" /> : null}
          </code>
        </pre>
      </div>

      <div className="ie-voice-core ie-code-core">
        <span className="ie-voice-ring" aria-hidden />
        <span className="ie-voice-ring ie-voice-ring--2" aria-hidden />
        <button
          type="button"
          className="ie-voice-orb ie-code-orb"
          aria-pressed={live}
          aria-label={live ? 'Detener código' : 'Generar software a medida'}
          onClick={() => setLive((v) => !v)}
        >
          {live ? <Square size={18} strokeWidth={1.75} fill="currentColor" /> : <Code2 size={22} strokeWidth={1.75} />}
        </button>
      </div>

      <p className="ie-voice-hint">{live ? 'Tocá para cerrar' : 'Tocá para codear'}</p>
    </div>
  );
}

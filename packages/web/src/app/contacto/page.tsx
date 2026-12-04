'use client';

import type { ReactNode } from 'react';
import { Mail, MapPin, Calendar } from 'lucide-react';
import { MarketingShell } from '@/components/marketing/MarketingShell';
import { DEMO_MAILTO } from '@/components/marketing/constants';
import { PrimaryButton, SectionHeader } from '@/components/marketing/ui';

const CTAS = [
  { label: 'Agendar demo', href: DEMO_MAILTO },
  { label: 'Solicitar diagnóstico', href: DEMO_MAILTO },
  { label: 'Automatizar mi atención', href: DEMO_MAILTO },
  { label: 'Integrar mis canales', href: DEMO_MAILTO },
  { label: 'Cotizar mi desarrollo', href: DEMO_MAILTO },
];

export default function ContactoPage() {
  return (
    <MarketingShell>
      <section className="ie-section" style={{ paddingTop: 120, textAlign: 'center', borderTop: 'none' }}>
        <SectionHeader
          badge="Contacto"
          title="Agendá una demo o escribinos"
          subtitle="Contanos qué querés automatizar y te respondemos con una propuesta adaptada a tu negocio."
        />
      </section>

      <section className="ie-content" style={{ paddingTop: 0 }}>
        <div className="ie-panel" style={{ maxWidth: 560, margin: '0 auto' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 22, marginBottom: 28 }}>
            <ContactRow
              icon={<Mail size={18} color="var(--ie-violet)" />}
              label="Email"
              value="pradoignacio.utn@icloud.com"
              href="mailto:pradoignacio.utn@icloud.com"
            />
            <ContactRow
              icon={<MapPin size={18} color="var(--ie-violet)" />}
              label="Ubicación"
              value="Corrientes, Argentina"
            />
            <ContactRow
              icon={<Calendar size={18} color="var(--ie-violet)" />}
              label="Demo"
              value="Coordinamos una reunión según tu disponibilidad"
            />
          </div>

          <PrimaryButton href={DEMO_MAILTO} external>
            Agendar demo por email
          </PrimaryButton>

          <p className="ie-section-sub" style={{ marginTop: 20, textAlign: 'center' }}>
            Si ya tenés cuenta en la plataforma, usá el botón <strong style={{ color: '#fff' }}>Acceder</strong> en
            el menú.
          </p>
        </div>

        <div style={{ maxWidth: 560, margin: '40px auto 0' }}>
          <p className="ie-section-label" style={{ textAlign: 'center' }}>
            También podés indicar tu interés
          </p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, justifyContent: 'center' }}>
            {CTAS.map((c) => (
              <a key={c.label} href={c.href} className="ie-btn ie-btn-ghost" style={{ padding: '10px 14px' }}>
                {c.label}
              </a>
            ))}
          </div>
        </div>
      </section>
    </MarketingShell>
  );
}

function ContactRow({
  icon,
  label,
  value,
  href,
}: {
  icon: ReactNode;
  label: string;
  value: string;
  href?: string;
}) {
  return (
    <div style={{ display: 'flex', gap: 14, alignItems: 'flex-start' }}>
      <div
        style={{
          width: 40,
          height: 40,
          borderRadius: 10,
          border: '1px solid var(--ie-line)',
          display: 'grid',
          placeItems: 'center',
          flexShrink: 0,
        }}
      >
        {icon}
      </div>
      <div>
        <div style={{ fontSize: 11, fontWeight: 600, color: 'var(--ie-dim)', marginBottom: 4, letterSpacing: '0.08em', textTransform: 'uppercase' }}>
          {label}
        </div>
        {href ? (
          <a href={href} style={{ fontSize: 15, color: 'var(--ie-violet-soft)', textDecoration: 'none' }}>
            {value}
          </a>
        ) : (
          <div style={{ fontSize: 15, color: 'var(--ie-muted)' }}>{value}</div>
        )}
      </div>
    </div>
  );
}

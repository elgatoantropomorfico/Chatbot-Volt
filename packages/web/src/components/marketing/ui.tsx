import { ArrowRight, CheckCircle2 } from 'lucide-react';
import Link from 'next/link';
import type { ReactNode } from 'react';

export function SectionHeader({
  badge,
  title,
  subtitle,
  align = 'center',
}: {
  badge: string;
  title: string;
  subtitle: string;
  align?: 'center' | 'left';
}) {
  return (
    <div
      style={{
        textAlign: align,
        maxWidth: align === 'center' ? 640 : 720,
        margin: align === 'center' ? '0 auto' : undefined,
      }}
    >
      <div className="ie-section-label" style={{ textAlign: align }}>
        {badge}
      </div>
      <h2 className="ie-section-title" style={{ maxWidth: align === 'center' ? '22ch' : '18ch', marginLeft: align === 'center' ? 'auto' : undefined, marginRight: align === 'center' ? 'auto' : undefined }}>
        {title}
      </h2>
      <p className="ie-section-sub" style={{ marginLeft: align === 'center' ? 'auto' : undefined, marginRight: align === 'center' ? 'auto' : undefined }}>
        {subtitle}
      </p>
    </div>
  );
}

export function PrimaryButton({
  href,
  children,
  external,
}: {
  href: string;
  children: ReactNode;
  external?: boolean;
}) {
  if (external || href.startsWith('mailto:')) {
    return (
      <a href={href} className="ie-btn ie-btn-primary">
        {children}
      </a>
    );
  }

  return (
    <Link href={href} className="ie-btn ie-btn-primary">
      {children}
    </Link>
  );
}

export function GhostButton({ href, children }: { href: string; children: ReactNode }) {
  const isHash = href.startsWith('#');

  if (isHash) {
    return (
      <a href={href} className="ie-btn ie-btn-ghost">
        {children}
      </a>
    );
  }

  return (
    <Link href={href} className="ie-btn ie-btn-ghost">
      {children}
    </Link>
  );
}

export function TextLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link href={href} className="ie-link">
      {children} <span aria-hidden>→</span>
    </Link>
  );
}

export function BulletList({ items }: { items: readonly string[] | string[] }) {
  return (
    <ul className="ie-list">
      {items.map((item, i) => (
        <li key={i}>{item}</li>
      ))}
    </ul>
  );
}

export function ContentBlock({
  title,
  paragraphs,
}: {
  title: string;
  paragraphs: string[];
}) {
  return (
    <div>
      <h3 className="ie-section-title" style={{ fontSize: 28, maxWidth: '22ch' }}>
        {title}
      </h3>
      {paragraphs.map((p) => (
        <p key={p.slice(0, 32)} className="ie-section-sub" style={{ marginBottom: 12 }}>
          {p}
        </p>
      ))}
    </div>
  );
}

export function FinalCTA({
  title,
  subtitle,
  buttonLabel,
  buttonHref,
}: {
  title: string;
  subtitle: string;
  buttonLabel: string;
  buttonHref: string;
}) {
  return (
    <section className="ie-cta" style={{ margin: '48px 40px 64px' }}>
      <h2>{title}</h2>
      <p>{subtitle}</p>
      <div className="ie-hero-actions" style={{ justifyContent: 'center' }}>
        <a href={buttonHref} className="ie-btn ie-btn-primary">
          {buttonLabel} <ArrowRight size={15} />
        </a>
      </div>
    </section>
  );
}

export function FeatureCard({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children?: ReactNode;
}) {
  return (
    <article className="ie-glow-card" style={{ minHeight: 0 }}>
      {children}
      <h3>{title}</h3>
      <p>{description}</p>
    </article>
  );
}

export function CheckRow({ children }: { children: ReactNode }) {
  return (
    <div style={{ display: 'flex', gap: 10, alignItems: 'flex-start', color: 'var(--ie-muted)', fontSize: 14 }}>
      <CheckCircle2 size={16} style={{ color: 'var(--ie-violet)', marginTop: 2, flexShrink: 0 }} />
      <span>{children}</span>
    </div>
  );
}

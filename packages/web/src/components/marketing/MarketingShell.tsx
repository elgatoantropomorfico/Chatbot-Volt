'use client';

import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import { Menu, PanelRightClose } from 'lucide-react';
import Link from 'next/link';
import {
  DEMO_MAILTO,
  NAV_LINKS,
  PLATFORM_LOGIN,
  SOLUTION_LINKS,
} from './constants';
import { PRODUCT_LINKS } from './products';
import { ProductsNavDropdown } from './ProductsNavDropdown';
import '@/styles/intelligent-energy.css';

function ScrollToTopOnNav() {
  const pathname = usePathname();
  useEffect(() => {
    const lenis = (window as unknown as { __voltLenis?: { scrollTo: (v: number, o?: object) => void } })
      .__voltLenis;
    if (lenis) lenis.scrollTo(0, { immediate: true });
    else window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;
  }, [pathname]);
  return null;
}

export function MarketingShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="ie">
      <ScrollToTopOnNav />
      <div className="ie-mesh" aria-hidden />
      <div className="ie-atmosphere" aria-hidden />
      <div className="ie-mesh-fade" aria-hidden />
      <div className="ie-frame" aria-hidden />
      <MarketingNavbar />
      <main style={{ position: 'relative', zIndex: 2 }}>{children}</main>
      <div className="ie-ticker" aria-hidden>
        <span>Volt AI Agents © · Intelligent Energy · Automatización · Integraciones · Software</span>
        <span>Volt AI Agents © · Intelligent Energy · Automatización · Integraciones · Software</span>
      </div>
      <MarketingFooter />
    </div>
  );
}

function MarketingNavbar() {
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [mobileOpen]);

  return (
    <>
      <div className="ie-nav-shell">
        <header className="ie-nav">
          <Link href="/" className="ie-brand">
            <img src="/logo_real_volt.svg" alt="" className="ie-brand-mark" width={18} height={18} />
            volt
          </Link>
          <div className="ie-nav-links">
            <Link href="/#soluciones">Soluciones</Link>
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
          className={`ie-burger${mobileOpen ? ' is-open' : ''}`}
          aria-label={mobileOpen ? 'Contraer menú' : 'Abrir menú'}
          aria-expanded={mobileOpen}
          onClick={() => setMobileOpen((v) => !v)}
        >
          {mobileOpen ? <PanelRightClose size={18} strokeWidth={1.5} /> : <Menu size={18} />}
        </button>
      </div>

      <div className={`ie-sidebar${mobileOpen ? ' is-open' : ''}`} aria-hidden={!mobileOpen}>
        <button
          type="button"
          className="ie-sidebar-scrim"
          aria-label="Cerrar menú"
          onClick={() => setMobileOpen(false)}
        />
        <aside className="ie-sidebar-panel">
          <div className="ie-sidebar-top">
            <p className="ie-sidebar-label">Menú</p>
          </div>
          <nav className="ie-sidebar-nav">
            <Link href="/#soluciones" onClick={() => setMobileOpen(false)}>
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
                onClick={() => setMobileOpen(false)}
              >
                {p.label}
              </a>
            ))}
            {NAV_LINKS.filter((l) => l.href !== '/').map((l) => (
              <Link key={l.href} href={l.href} onClick={() => setMobileOpen(false)}>
                {l.label}
              </Link>
            ))}
            {SOLUTION_LINKS.map((s) => (
              <Link key={s.href} href={s.href} onClick={() => setMobileOpen(false)}>
                {s.label}
              </Link>
            ))}
          </nav>
          <a
            href={PLATFORM_LOGIN}
            className="ie-sidebar-cta"
            onClick={() => setMobileOpen(false)}
          >
            Acceder
          </a>
        </aside>
      </div>
    </>
  );
}

function MarketingFooter() {
  return (
    <footer className="ie-footer">
      <div>
        <strong>Volt</strong>
        <p>IA y automatización para empresas.</p>
        <p style={{ marginTop: 8 }}>Corrientes, Argentina</p>
      </div>
      <div className="col">
        <strong>Soluciones</strong>
        {SOLUTION_LINKS.map((s) => (
          <Link key={s.href} href={s.href}>
            {s.label}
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
        <a href={DEMO_MAILTO}>Agendar demo</a>
        <span>CUIT 20-39196909-5</span>
        <a href="mailto:pradoignacio.utn@icloud.com">pradoignacio.utn@icloud.com</a>
      </div>
    </footer>
  );
}

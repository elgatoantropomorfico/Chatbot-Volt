'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { ChevronDown, ExternalLink } from 'lucide-react';
import { PRODUCT_LINKS } from './products';

export function ProductsNavDropdown() {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDoc = (e: MouseEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onDoc);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDoc);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  return (
    <div
      className={`ie-nav-dd${open ? ' is-open' : ''}`}
      ref={rootRef}
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
    >
      <button
        type="button"
        className="ie-nav-dd-trigger"
        aria-expanded={open}
        aria-haspopup="true"
        onClick={() => setOpen((v) => !v)}
      >
        Productos <ChevronDown size={12} strokeWidth={2} />
      </button>
      <div className="ie-nav-dd-panel" role="menu">
        {PRODUCT_LINKS.map((p) => (
          <div key={p.href} className="ie-nav-dd-row">
            <Link href={p.href} className="ie-nav-dd-item" role="menuitem" onClick={() => setOpen(false)}>
              <strong>{p.label}</strong>
              <span>{p.short}</span>
            </Link>
            <a
              href={p.productUrl}
              className="ie-nav-dd-ext"
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Abrir ${p.label}`}
              onClick={() => setOpen(false)}
            >
              <ExternalLink size={12} />
            </a>
          </div>
        ))}
      </div>
    </div>
  );
}

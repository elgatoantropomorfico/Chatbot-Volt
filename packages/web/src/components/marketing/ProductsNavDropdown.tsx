'use client';

import { useEffect, useRef, useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { PRODUCT_LINKS } from './products';

export function ProductsNavDropdown() {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearClose = () => {
    if (closeTimer.current) {
      clearTimeout(closeTimer.current);
      closeTimer.current = null;
    }
  };

  const openMenu = () => {
    clearClose();
    setOpen(true);
  };

  const scheduleClose = () => {
    clearClose();
    closeTimer.current = setTimeout(() => setOpen(false), 220);
  };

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

  useEffect(() => () => clearClose(), []);

  return (
    <div
      className={`ie-nav-dd${open ? ' is-open' : ''}`}
      ref={rootRef}
      onMouseEnter={openMenu}
      onMouseLeave={scheduleClose}
    >
      <button
        type="button"
        className="ie-nav-dd-trigger"
        aria-expanded={open}
        aria-haspopup="true"
        onClick={() => {
          clearClose();
          setOpen((v) => !v);
        }}
      >
        Productos <ChevronDown size={12} strokeWidth={2} />
      </button>
      <div className="ie-nav-dd-panel" role="menu">
        {PRODUCT_LINKS.map((p) => (
          <a
            key={p.productUrl}
            href={p.productUrl}
            className="ie-nav-dd-item"
            role="menuitem"
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => setOpen(false)}
          >
            <strong>{p.label}</strong>
            <span>{p.short}</span>
          </a>
        ))}
      </div>
    </div>
  );
}

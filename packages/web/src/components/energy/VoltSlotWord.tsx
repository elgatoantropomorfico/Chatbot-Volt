'use client';

import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { usePrefersReducedMotion } from './hooks';

/** Same letter-count as Energy / Agents (6) so the trailing dot never hangs */
const DEFAULT_WORDS = ['Energy', 'Agents', 'Motion', 'Engine'];

type Props = {
  words?: string[];
  /** Pause between lands (ms) */
  interval?: number;
  className?: string;
};

/**
 * Single-pass slot reel: spins once, lands sharp — no bounce / no width morph.
 */
export function VoltSlotWord({
  words = DEFAULT_WORDS,
  interval = 6000,
  className,
}: Props) {
  const reduced = usePrefersReducedMotion();
  const viewport = useRef<HTMLSpanElement>(null);
  const reel = useRef<HTMLSpanElement>(null);
  const measure = useRef<HTMLSpanElement>(null);
  const [index, setIndex] = useState(0);
  const [width, setWidth] = useState<number | undefined>(undefined);
  const lineH = useRef(0);
  const busy = useRef(false);
  const indexRef = useRef(0);

  const reelWords = useMemo(
    () => [...words, ...words, ...words, ...words],
    [words],
  );
  const park = words.length;

  const measureEnergyWidth = () => {
    const el = measure.current;
    if (!el) return 0;
    el.textContent = 'Energy';
    return Math.ceil(el.getBoundingClientRect().width) + 4;
  };

  const syncLine = () => {
    const vp = viewport.current;
    if (!vp) return 0;
    const h = vp.getBoundingClientRect().height;
    lineH.current = h;
    return h;
  };

  useLayoutEffect(() => {
    const h = syncLine();
    setWidth(measureEnergyWidth());
    if (reel.current && h) {
      gsap.set(reel.current, { y: -park * h, filter: 'blur(0px)' });
    }
  }, [words, park]);

  useEffect(() => {
    indexRef.current = index;
  }, [index]);

  useEffect(() => {
    if (reduced) return;

    const spin = () => {
      const reelEl = reel.current;
      const vp = viewport.current;
      if (busy.current || !reelEl || !vp) return;
      busy.current = true;

      const h = syncLine() || lineH.current;
      if (!h) {
        busy.current = false;
        return;
      }

      const from = indexRef.current;
      const to = (from + 1) % words.length;
      const startY = -(park + from) * h;
      const endY = -(park + from + words.length + 1) * h;
      const settleY = -(park + to) * h;

      gsap.killTweensOf(reelEl);
      gsap.set(reelEl, { y: startY, filter: 'blur(0px)' });

      // Un solo pase: gira con blur y cae nítida — sin bounce
      gsap.fromTo(
        reelEl,
        { y: startY },
        {
          y: endY,
          duration: 1.05,
          ease: 'power3.inOut',
          onUpdate() {
            const p = this.progress();
            // Blur mid-spin, sharp at start/end (single landing)
            const blur = Math.sin(p * Math.PI) * 5;
            reelEl.style.filter = `blur(${blur.toFixed(2)}px)`;
          },
          onComplete: () => {
            gsap.set(reelEl, { y: settleY, filter: 'blur(0px)' });
            setIndex(to);
            busy.current = false;
          },
        },
      );
    };

    const id = window.setInterval(spin, interval);
    return () => {
      window.clearInterval(id);
      if (reel.current) gsap.killTweensOf(reel.current);
    };
  }, [interval, reduced, words, park]);

  if (reduced) {
    return <strong className={className}>{words[index]}.</strong>;
  }

  return (
    <strong className={`ie-slot ${className ?? ''}`.trim()} aria-live="polite">
      <span className="ie-slot-measure" ref={measure} aria-hidden>
        Energy
      </span>
      <span
        className="ie-slot-viewport"
        ref={viewport}
        style={width != null ? { width } : undefined}
      >
        <span className="ie-slot-reel" ref={reel}>
          {reelWords.map((w, i) => (
            <span className="ie-slot-item" key={`${w}-${i}`}>
              {w}
            </span>
          ))}
        </span>
      </span>
      <span className="ie-slot-dot">.</span>
    </strong>
  );
}

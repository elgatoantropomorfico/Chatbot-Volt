'use client';

import { Suspense, useEffect, useState, type ReactNode } from 'react';
import { Canvas } from '@react-three/fiber';
import { AdaptiveDpr, AdaptiveEvents, Preload } from '@react-three/drei';
import * as THREE from 'three';
import { useInView, useIsMobileEnergy, usePrefersReducedMotion } from './hooks';
import { LIQUID_PALETTE } from './VoltLiquidEnv';

type Props = {
  children: ReactNode;
  className?: string;
  compact?: boolean;
  /** Hero framing — ACES, optional locked exposure/camera */
  hero?: boolean;
  cameraPosition?: [number, number, number];
  cameraFov?: number;
  exposure?: number;
};

export function VoltEnergyCanvas({
  children,
  className,
  compact,
  hero,
  cameraPosition,
  cameraFov,
  exposure,
}: Props) {
  const reduced = usePrefersReducedMotion();
  const mobile = useIsMobileEnergy();
  const { ref, inView } = useInView(compact ? '80px' : '200px');
  const [tabVisible, setTabVisible] = useState(true);
  // Hero mounts with the page — no late intersection gate
  const active = hero ? true : inView;
  const dpr: [number, number] = hero ? [1, 1.5] : compact || mobile ? [1, 1.35] : [1, 1.85];
  const tone = exposure ?? (hero ? 0.72 : 0.85);
  const camPos: [number, number, number] =
    cameraPosition ?? (compact ? [0, 0.1, 3.6] : [0, 0.15, 5.2]);
  const fov = cameraFov ?? (compact ? 40 : 36);

  useEffect(() => {
    const onVis = () => setTabVisible(document.visibilityState === 'visible');
    onVis();
    document.addEventListener('visibilitychange', onVis);
    return () => document.removeEventListener('visibilitychange', onVis);
  }, []);

  // Hero stage uses absolute `inset` bleed in CSS — inline 100% width
  // overrides `width:auto` and ignores `right`, shifting the canvas left
  // and leaving a black strip on the right (classic absolute left+width trap).
  const fillStyle = hero ? undefined : ({ width: '100%', height: '100%' } as const);

  if (reduced) {
    return (
      <div
        ref={ref}
        className={className}
        style={{
          ...fillStyle,
          background: `radial-gradient(ellipse at 50% 18%, ${LIQUID_PALETTE.electricViolet}55, transparent 52%), radial-gradient(ellipse at 70% 12%, ${LIQUID_PALETTE.coral}33, transparent 45%), ${LIQUID_PALETTE.violetBlack}`,
        }}
        aria-hidden
      />
    );
  }

  return (
    <div ref={ref} className={className} style={fillStyle}>
      {active ? (
        <Canvas
          dpr={dpr}
          frameloop={tabVisible ? 'always' : 'never'}
          gl={{
            antialias: !mobile && !compact,
            alpha: true,
            premultipliedAlpha: false,
            powerPreference: mobile || compact ? 'low-power' : 'high-performance',
            toneMapping: THREE.ACESFilmicToneMapping,
            toneMappingExposure: tone,
            outputColorSpace: THREE.SRGBColorSpace,
          }}
          onCreated={({ gl, clock }) => {
            gl.setClearColor(0x000000, 0);
            gl.toneMapping = THREE.ACESFilmicToneMapping;
            gl.toneMappingExposure = tone;
            // Evita saltos de elapsedTime al remontar / volver a visible
            clock.stop();
            clock.start();
          }}
          camera={{
            position: camPos,
            fov,
            near: 0.1,
            far: 60,
          }}
          style={{ background: 'transparent' }}
        >
          <Suspense fallback={null}>
            {children}
            {/* AdaptiveDpr causes luminance flicker on the ribbon — skip on hero */}
            {!hero ? <AdaptiveDpr pixelated /> : null}
            <AdaptiveEvents />
            {!compact ? <Preload all /> : null}
          </Suspense>
        </Canvas>
      ) : (
        <div
          aria-hidden
          style={{
            width: '100%',
            height: '100%',
            background: `radial-gradient(ellipse at 50% 22%, ${LIQUID_PALETTE.deepViolet}44, transparent 55%), #000`,
          }}
        />
      )}
    </div>
  );
}

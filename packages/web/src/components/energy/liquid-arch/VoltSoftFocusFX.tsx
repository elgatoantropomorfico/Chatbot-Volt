'use client';

import { EffectComposer, Bloom, Vignette } from '@react-three/postprocessing';
import { KernelSize } from 'postprocessing';

/**
 * Soft-focus en silueta + halo centrado.
 * Smoothing alto / un solo bloom agresivo para evitar parpadeos de umbral.
 */
export function VoltSoftFocusFX({
  intensity = 2.0,
  threshold = 0.14,
}: {
  intensity?: number;
  threshold?: number;
}) {
  return (
    <EffectComposer multisampling={0} enableNormalPass={false}>
      <Bloom
        luminanceThreshold={threshold}
        luminanceSmoothing={0.95}
        intensity={intensity}
        levels={6}
        mipmapBlur
        kernelSize={KernelSize.LARGE}
      />
      <Bloom
        luminanceThreshold={Math.min(0.5, threshold + 0.22)}
        luminanceSmoothing={0.55}
        intensity={intensity * 0.22}
        levels={3}
        mipmapBlur
        kernelSize={KernelSize.MEDIUM}
      />
      <Bloom
        luminanceThreshold={threshold * 0.75}
        luminanceSmoothing={0.98}
        intensity={intensity * 0.07}
        levels={7}
        mipmapBlur
        kernelSize={KernelSize.HUGE}
      />
      <Vignette offset={0.15} darkness={0.55} />
    </EffectComposer>
  );
}

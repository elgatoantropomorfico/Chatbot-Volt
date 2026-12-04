'use client';

import { EffectComposer, Bloom, Vignette } from '@react-three/postprocessing';

export function VoltBloomFX({ compact = false }: { compact?: boolean }) {
  if (compact) return null;
  return (
    <EffectComposer multisampling={0} enableNormalPass={false}>
      <Bloom
        luminanceThreshold={0.18}
        luminanceSmoothing={0.5}
        intensity={1.35}
        mipmapBlur
      />
      <Vignette offset={0.15} darkness={0.45} />
    </EffectComposer>
  );
}

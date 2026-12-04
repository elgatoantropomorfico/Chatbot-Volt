'use client';

import { Environment, Lightformer } from '@react-three/drei';
import { BackSide } from 'three';

/** Reflection palette — saturated, never white studio */
export const LIQUID_PALETTE = {
  violetBlack: '#100724',
  deepViolet: '#4920CF',
  electricViolet: '#873CFF',
  magenta: '#D746D4',
  coral: '#FF7858',
} as const;

/**
 * Dark colored reflection environment.
 * Specular whites usually come from HDRI — this replaces city/studio presets.
 */
export function VoltLiquidEnv({ lite = false }: { lite?: boolean }) {
  return (
    <Environment resolution={lite ? 128 : 256} environmentIntensity={0.9}>
      <group rotation={[0, 0.35, 0]}>
        <mesh scale={14}>
          <sphereGeometry args={[1, 24, 24]} />
          <meshBasicMaterial color={LIQUID_PALETTE.violetBlack} side={BackSide} />
        </mesh>

        <Lightformer
          form="rect"
          intensity={3.4}
          color={LIQUID_PALETTE.electricViolet}
          position={[5.2, 2.8, -2]}
          scale={[2.0, 10, 1]}
        />
        <Lightformer
          form="rect"
          intensity={2.5}
          color={LIQUID_PALETTE.magenta}
          position={[-5.2, 1.4, 1.2]}
          scale={[1.7, 8, 1]}
        />
        <Lightformer
          form="rect"
          intensity={2.2}
          color={LIQUID_PALETTE.coral}
          position={[1.2, -3.2, 4]}
          scale={[9, 1.3, 1]}
        />
        <Lightformer
          form="rect"
          intensity={1.9}
          color={LIQUID_PALETTE.deepViolet}
          position={[-1.5, 4.8, -3]}
          scale={[7, 1.5, 1]}
        />
        <Lightformer
          form="ring"
          intensity={1.35}
          color={LIQUID_PALETTE.electricViolet}
          position={[0, 0.5, -5.5]}
          scale={5.5}
        />
        <Lightformer
          form="circle"
          intensity={0.45}
          color={LIQUID_PALETTE.deepViolet}
          position={[0, 2, 6]}
          scale={3.5}
        />
      </group>
    </Environment>
  );
}

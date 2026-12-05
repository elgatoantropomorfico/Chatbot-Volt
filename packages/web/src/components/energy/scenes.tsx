'use client';

import type { MutableRefObject } from 'react';
import { VoltEnergyCanvas } from './VoltEnergyCanvas';
import { VoltMobiusSculpture, type MobiusVariant } from './VoltMobiusSculpture';
import { VoltLiquidEnv } from './VoltLiquidEnv';
import { useIsMobileEnergy } from './hooks';
import {
  DEFAULT_LIQUID_ARCH_CAMERA,
  DEFAULT_LIQUID_ARCH_PRESET,
  VoltLiquidArch,
  type LiquidArchSurgeApi,
} from './liquid-arch/VoltLiquidArch';
import { VoltSoftFocusFX } from './liquid-arch/VoltSoftFocusFX';

/**
 * Hero: locked VoltLiquidArch from lab calibration (soft-focus + concentrated halo).
 */
export function HeroEnergyScene({
  surgeApiRef,
}: {
  surgeApiRef?: MutableRefObject<LiquidArchSurgeApi | null>;
}) {
  const mobile = useIsMobileEnergy();
  const cam = DEFAULT_LIQUID_ARCH_CAMERA;
  // Mobile portrait: FOV más alto para que entre el arco completo (sin inset lateral)
  const camPos: [number, number, number] = mobile
    ? [cam.x, cam.y - 0.15, cam.z + 2.8]
    : [cam.x, cam.y, cam.z];
  const camFov = mobile ? Math.min(62, cam.fov + 12) : cam.fov;
  const archParams = mobile
    ? {
        ...DEFAULT_LIQUID_ARCH_PRESET,
        scale: DEFAULT_LIQUID_ARCH_PRESET.scale * 0.92,
        positionY: DEFAULT_LIQUID_ARCH_PRESET.positionY + 0.35,
        showFilaments: false,
      }
    : {
        ...DEFAULT_LIQUID_ARCH_PRESET,
        showFilaments: false,
      };

  return (
    <VoltEnergyCanvas
      className="ie-hero-stage"
      hero
      cameraPosition={camPos}
      cameraFov={camFov}
      exposure={cam.exposure}
    >
      <ambientLight intensity={0.04} color="#4920CF" />
      <spotLight
        position={[5, 4, 6]}
        intensity={2.6}
        angle={0.28}
        penumbra={0.7}
        color="#873CFF"
      />
      <spotLight
        position={[-4, 2, 4]}
        intensity={1.8}
        angle={0.32}
        penumbra={0.75}
        color="#D746D4"
      />
      <spotLight
        position={[2, -2, 5]}
        intensity={1.5}
        angle={0.38}
        penumbra={0.8}
        color="#FF7858"
      />
      <VoltLiquidEnv />
      <VoltLiquidArch
        params={archParams}
        staticPose
        surgeApiRef={surgeApiRef}
      />
      <VoltSoftFocusFX intensity={2.1} threshold={0.1} />
    </VoltEnergyCanvas>
  );
}

export function SolutionMiniScene({ variant }: { variant: MobiusVariant }) {
  const v = variant === 'arc' || variant === 'edge' ? 'ribbon' : variant;
  return (
    <VoltEnergyCanvas className="ie-card-stage" compact>
      <VoltMobiusSculpture variant={v} lite loopScale={0.8} elongation={1.55} frameCamera={false} />
    </VoltEnergyCanvas>
  );
}

export function PageHeroScene({ variant = 'edge' }: { variant?: MobiusVariant }) {
  return (
    <VoltEnergyCanvas className="ie-page-hero-stage">
      <VoltMobiusSculpture
        variant={variant === 'orbital' ? 'orbital' : variant === 'modular' ? 'ribbon' : 'edge'}
        ribbonWidth={0.45}
        ribbonThickness={0.08}
        elongation={1.75}
        asymmetry={0.12}
        tilt={0.2}
      />
    </VoltEnergyCanvas>
  );
}

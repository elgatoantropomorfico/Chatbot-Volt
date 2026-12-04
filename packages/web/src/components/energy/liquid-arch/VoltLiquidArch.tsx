'use client';

import { useEffect, useMemo, useRef, type MutableRefObject } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { buildFilamentGeometry, buildLiquidArchGeometry } from './buildLiquidArchGeometry';
import { createLiquidArchMaterial } from './liquidArchShader';

export type VoltLiquidArchParams = {
  archWidth: number;
  archHeight: number;
  archDepth: number;
  ribbonWidth: number;
  surfaceThickness: number;
  curvature: number;
  torsion: number;
  undulation: number;
  widthVariation: number;
  thicknessVariation: number;
  visualOpacity: number;
  transmission: number;
  refractionBias: number;
  chromatic: number;
  saturation: number;
  fresnelPower: number;
  absorption: number;
  /** degrees */
  rotationX: number;
  rotationY: number;
  rotationZ: number;
  positionX: number;
  positionY: number;
  positionZ: number;
  scale: number;
  shellCount: number;
  shellSpread: number;
  showFilaments: boolean;
  /** Surface undulation amplitude (looping water spin) */
  waveAmp: number;
  waveSpeed: number;
  /** How fast color/deform travels around the ring */
  spin: number;
  /** Emissive / unreal glow strength */
  glow: number;
};

/** Locked hero preset — calibrated in /lab/liquid-arch */
export const DEFAULT_LIQUID_ARCH_PRESET: VoltLiquidArchParams = {
  archWidth: 4.33,
  archHeight: 5.88,
  archDepth: 3,
  ribbonWidth: 0.15,
  surfaceThickness: 0.405,
  curvature: 0.76,
  torsion: 0.51,
  undulation: 1.5,
  widthVariation: 0.15,
  thicknessVariation: 1,
  visualOpacity: 1,
  transmission: 0.6,
  refractionBias: 1.6,
  chromatic: 0.47,
  saturation: 1.93,
  fresnelPower: 1.15,
  absorption: 3,
  rotationX: -30,
  rotationY: 45,
  rotationZ: -25.5,
  positionX: 3,
  positionY: -5,
  positionZ: 0.87,
  scale: 1.48,
  shellCount: 2,
  shellSpread: 0.076,
  showFilaments: true,
  waveAmp: 0.25,
  waveSpeed: 0.55,
  spin: 0.4,
  glow: 2.95,
};

export const DEFAULT_LIQUID_ARCH_CAMERA = {
  x: 3.96,
  y: -0.2,
  z: 11.31,
  fov: 48,
  exposure: 0.84,
};

export type LiquidArchSurgeApi = {
  /** One soft electric pass (ease in/out). No-ops while cooling down. */
  pulse: () => void;
};

type Props = {
  params: VoltLiquidArchParams;
  /**
   * When true: transform stays fixed (no group drift).
   * Surface undulation still loops in the shader — “agua girando en sí misma”.
   */
  staticPose?: boolean;
  /** Registers pulse() so the hero can fire a surge on hover — no React re-renders */
  surgeApiRef?: MutableRefObject<LiquidArchSurgeApi | null>;
};

const SURGE_DURATION = 3.2; // seconds — very soft ease-in/out pass
const SURGE_COOLDOWN = 2.4; // shorter chill between pulses

export function VoltLiquidArch({ params, staticPose = true, surgeApiRef }: Props) {
  const group = useRef<THREE.Group>(null);
  const mats = useRef<THREE.ShaderMaterial[]>([]);
  const surgeT = useRef(-1); // -1 idle, else elapsed in surge
  const lastPulseAt = useRef(-999);
  /** Local clock — wall-clock catch-up al volver a la pestaña rompe el undulation */
  const localT = useRef(0);

  const geom = useMemo(
    () =>
      buildLiquidArchGeometry({
        archWidth: params.archWidth,
        archHeight: params.archHeight,
        archDepth: params.archDepth,
        ribbonWidth: params.ribbonWidth,
        surfaceThickness: params.surfaceThickness,
        curvature: params.curvature,
        torsion: params.torsion,
        undulation: Math.max(params.undulation, 0.35),
        widthVariation: params.widthVariation,
        thicknessVariation: params.thicknessVariation,
        segmentsU: 260,
        segmentsV: 44,
      }),
    [
      params.archWidth,
      params.archHeight,
      params.archDepth,
      params.ribbonWidth,
      params.surfaceThickness,
      params.curvature,
      params.torsion,
      params.undulation,
      params.widthVariation,
      params.thicknessVariation,
    ],
  );

  const filamentA = useMemo(
    () =>
      buildFilamentGeometry({
        archWidth: params.archWidth,
        archHeight: params.archHeight,
        archDepth: params.archDepth,
        curvature: params.curvature,
        undulation: Math.max(params.undulation, 0.4),
        radius: 0.024,
        offset: 0.14,
      }),
    [params.archWidth, params.archHeight, params.archDepth, params.curvature, params.undulation],
  );

  const filamentB = useMemo(
    () =>
      buildFilamentGeometry({
        archWidth: params.archWidth * 0.98,
        archHeight: params.archHeight * 0.98,
        archDepth: params.archDepth,
        curvature: params.curvature,
        undulation: Math.max(params.undulation, 0.4) * 1.1,
        radius: 0.016,
        offset: -0.1,
      }),
    [params.archWidth, params.archHeight, params.archDepth, params.curvature, params.undulation],
  );

  useEffect(() => {
    if (surgeApiRef) {
      surgeApiRef.current = {
        pulse: () => {
          const now = performance.now() / 1000;
          if (now - lastPulseAt.current < SURGE_COOLDOWN) return;
          if (surgeT.current >= 0) return;
          lastPulseAt.current = now;
          surgeT.current = 0;
        },
      };
    }
    return () => {
      if (surgeApiRef) surgeApiRef.current = null;
      geom.dispose();
      filamentA.dispose();
      filamentB.dispose();
      mats.current.forEach((m) => m.dispose());
    };
  }, [geom, filamentA, filamentB, surgeApiRef]);

  useFrame((_state, delta) => {
    // Capear delta: al volver de background el browser suelta un frame enorme
    const d = Math.min(Math.max(delta, 0), 1 / 28);
    localT.current += d;
    const t = localT.current;

    // Latigazo muy suave: curva más ancha, pico bajo
    let envelope = 0;
    if (surgeT.current >= 0) {
      surgeT.current += d;
      const u = Math.min(1, surgeT.current / SURGE_DURATION);
      // smootherstep-ish bell — menos “snap” que un sin puro
      const s = u * u * (3 - 2 * u);
      envelope = Math.sin(s * Math.PI);
      if (u >= 1) surgeT.current = -1;
    }

    const speedMul = 1 + envelope * 0.28;
    const spinMul = 1 + envelope * 0.14;
    const ampMul = 1 + envelope * 0.04;

    mats.current.forEach((m) => {
      if (!m?.uniforms) return;
      m.uniforms.uTime.value = t;
      m.uniforms.uOpacity.value = params.visualOpacity;
      m.uniforms.uTransmission.value = params.transmission;
      m.uniforms.uFresnelPower.value = params.fresnelPower;
      m.uniforms.uChromatic.value = params.chromatic;
      m.uniforms.uAbsorption.value = params.absorption;
      m.uniforms.uSaturation.value = params.saturation;
      m.uniforms.uGlow.value = params.glow;
      m.uniforms.uWaveAmp.value = params.waveAmp * ampMul;
      m.uniforms.uWaveSpeed.value = params.waveSpeed * speedMul;
      m.uniforms.uSpin.value = params.spin * spinMul;
    });

    // Anchor stays put — only optional micro breath if not staticPose
    if (!staticPose && group.current) {
      group.current.position.y = params.positionY + Math.sin(t * 0.35) * 0.02;
    }
  });

  const shells = Math.max(1, Math.min(5, Math.round(params.shellCount)));

  return (
    <group
      ref={group}
      position={[params.positionX, params.positionY, params.positionZ]}
      rotation={[
        THREE.MathUtils.degToRad(params.rotationX),
        THREE.MathUtils.degToRad(params.rotationY),
        THREE.MathUtils.degToRad(params.rotationZ),
      ]}
      scale={params.scale}
    >
      {Array.from({ length: shells }).map((_, i) => {
        const mid = (shells - 1) / 2;
        const offset = (i - mid) * params.shellSpread;
        const opacityScale = 1 - Math.abs(i - mid) * 0.16;
        return (
          <ShellMesh
            key={i}
            geometry={geom}
            opacity={params.visualOpacity * opacityScale}
            transmission={params.transmission}
            saturation={params.saturation}
            glow={params.glow * (1 - Math.abs(i - mid) * 0.12)}
            waveAmp={params.waveAmp}
            waveSpeed={params.waveSpeed}
            spin={params.spin}
            position={[0, 0, offset]}
            scale={1 + Math.abs(offset) * 0.4}
            register={(m) => {
              mats.current[i] = m;
            }}
          />
        );
      })}

      {params.showFilaments ? (
        <>
          {/* Soft additive tubes — thicker + low opacity so bloom eats hard edges */}
          <mesh geometry={filamentA} scale={[1.55, 1.55, 1.55]}>
            <meshBasicMaterial
              color="#873CFF"
              transparent
              opacity={0.14}
              depthWrite={false}
              blending={THREE.AdditiveBlending}
            />
          </mesh>
          <mesh geometry={filamentB} scale={[1.7, 1.7, 1.7]}>
            <meshBasicMaterial
              color="#FF7858"
              transparent
              opacity={0.09}
              depthWrite={false}
              blending={THREE.AdditiveBlending}
            />
          </mesh>
          <mesh geometry={filamentA} scale={[2.1, 2.1, 2.1]}>
            <meshBasicMaterial
              color="#D746D4"
              transparent
              opacity={0.05}
              depthWrite={false}
              blending={THREE.AdditiveBlending}
            />
          </mesh>
        </>
      ) : null}
    </group>
  );
}

function ShellMesh({
  geometry,
  opacity,
  transmission,
  saturation,
  glow,
  waveAmp,
  waveSpeed,
  spin,
  position,
  scale,
  register,
}: {
  geometry: THREE.BufferGeometry;
  opacity: number;
  transmission: number;
  saturation: number;
  glow: number;
  waveAmp: number;
  waveSpeed: number;
  spin: number;
  position: [number, number, number];
  scale: number;
  register: (m: THREE.ShaderMaterial) => void;
}) {
  const mat = useMemo(
    () =>
      createLiquidArchMaterial({
        opacity,
        transmission,
        saturation,
        glow,
        waveAmp,
        waveSpeed,
        spin,
      }),
    [opacity, transmission, saturation, glow, waveAmp, waveSpeed, spin],
  );

  useEffect(() => {
    register(mat);
    return () => mat.dispose();
  }, [mat, register]);

  return (
    <mesh geometry={geometry} position={position} scale={scale} material={mat} frustumCulled={false} />
  );
}

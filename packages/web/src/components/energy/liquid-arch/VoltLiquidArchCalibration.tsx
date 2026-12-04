'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useThree } from '@react-three/fiber';
import { AdaptiveDpr, OrbitControls } from '@react-three/drei';
import { button, folder, useControls } from 'leva';
import * as THREE from 'three';
import { VoltLiquidEnv } from '../VoltLiquidEnv';
import {
  DEFAULT_LIQUID_ARCH_CAMERA,
  DEFAULT_LIQUID_ARCH_PRESET,
  VoltLiquidArch,
  type VoltLiquidArchParams,
} from './VoltLiquidArch';
import { VoltSoftFocusFX } from './VoltSoftFocusFX';

/**
 * Isolated calibration lab.
 * Surface undulates in-loop (shader); transform stays anchored.
 */
export function VoltLiquidArchCalibration() {
  const [exported, setExported] = useState('');
  const paramsRef = useRef<VoltLiquidArchParams>(DEFAULT_LIQUID_ARCH_PRESET);
  const camRef = useRef({ ...DEFAULT_LIQUID_ARCH_CAMERA });

  const P = DEFAULT_LIQUID_ARCH_PRESET;
  const C = DEFAULT_LIQUID_ARCH_CAMERA;

  const controls = useControls({
    Camera: folder({
      camX: { value: C.x, min: -6, max: 6, step: 0.01 },
      camY: { value: C.y, min: -4, max: 4, step: 0.01 },
      camZ: { value: C.z, min: 2, max: 20, step: 0.01 },
      fov: { value: C.fov, min: 20, max: 60, step: 0.5 },
      exposure: { value: C.exposure, min: 0.3, max: 1.6, step: 0.01 },
    }),
    Transform: folder({
      positionX: { value: P.positionX, min: -3, max: 3, step: 0.01 },
      positionY: { value: P.positionY, min: -5, max: 3, step: 0.01 },
      positionZ: { value: P.positionZ, min: -3, max: 3, step: 0.01 },
      rotationX: { value: P.rotationX, min: -45, max: 45, step: 0.5 },
      rotationY: { value: P.rotationY, min: -45, max: 45, step: 0.5 },
      rotationZ: { value: P.rotationZ, min: -45, max: 45, step: 0.5 },
      scale: { value: P.scale, min: 0.4, max: 2.2, step: 0.01 },
    }),
    Shape: folder({
      archWidth: { value: P.archWidth, min: 1.5, max: 8, step: 0.01 },
      archHeight: { value: P.archHeight, min: 1.2, max: 8, step: 0.01 },
      archDepth: { value: P.archDepth, min: 0.2, max: 3, step: 0.01 },
      ribbonWidth: { value: P.ribbonWidth, min: 0.15, max: 1.4, step: 0.01 },
      surfaceThickness: { value: P.surfaceThickness, min: 0.04, max: 0.7, step: 0.005 },
      curvature: { value: P.curvature, min: 0, max: 1, step: 0.01 },
      torsion: { value: P.torsion, min: 0, max: 1.5, step: 0.01 },
      undulation: { value: P.undulation, min: 0, max: 1.5, step: 0.01 },
      widthVariation: { value: P.widthVariation, min: 0, max: 1, step: 0.01 },
      thicknessVariation: { value: P.thicknessVariation, min: 0, max: 1, step: 0.01 },
    }),
    Motion: folder({
      waveAmp: { value: P.waveAmp, min: 0, max: 0.25, step: 0.001 },
      waveSpeed: { value: P.waveSpeed, min: 0.1, max: 2.5, step: 0.01 },
      spin: { value: P.spin, min: 0, max: 3, step: 0.01 },
    }),
    Material: folder({
      visualOpacity: { value: P.visualOpacity, min: 0.05, max: 1, step: 0.01 },
      transmission: { value: P.transmission, min: 0.1, max: 1, step: 0.01 },
      saturation: { value: P.saturation, min: 0.4, max: 2.5, step: 0.01 },
      chromatic: { value: P.chromatic, min: 0, max: 2, step: 0.01 },
      fresnelPower: { value: P.fresnelPower, min: 1, max: 6, step: 0.05 },
      absorption: { value: P.absorption, min: 0.1, max: 3, step: 0.01 },
      refractionBias: { value: P.refractionBias, min: 1.05, max: 1.6, step: 0.01 },
      glow: { value: P.glow, min: 0, max: 3, step: 0.01 },
    }),
    Layers: folder({
      shellCount: { value: P.shellCount, min: 1, max: 5, step: 1 },
      shellSpread: { value: Math.max(P.shellSpread, 0.06), min: 0.01, max: 0.18, step: 0.001 },
      showFilaments: P.showFilaments,
    }),
    SoftFocus: folder({
      bloomIntensity: { value: 2.1, min: 0, max: 5, step: 0.05 },
      bloomThreshold: { value: 0.1, min: 0, max: 0.6, step: 0.01 },
    }),
    'Copy preset JSON': button(() => {
      const p = paramsRef.current;
      const c = camRef.current;
      const preset = {
        ...p,
        camera: c,
        seedMapped: {
          archWidth: Math.round(p.archWidth * 20),
          archHeight: Math.round(p.archHeight * 20),
          surfaceThickness: Math.round(p.surfaceThickness * 100),
          rotation: Math.round(p.rotationY),
          visualOpacity: Math.round(p.visualOpacity * 100),
        },
      };
      const json = JSON.stringify(preset, null, 2);
      setExported(json);
      void navigator.clipboard?.writeText(json);
    }),
  });

  const params: VoltLiquidArchParams = useMemo(
    () => ({
      archWidth: controls.archWidth,
      archHeight: controls.archHeight,
      archDepth: controls.archDepth,
      ribbonWidth: controls.ribbonWidth,
      surfaceThickness: controls.surfaceThickness,
      curvature: controls.curvature,
      torsion: controls.torsion,
      undulation: controls.undulation,
      widthVariation: controls.widthVariation,
      thicknessVariation: controls.thicknessVariation,
      visualOpacity: controls.visualOpacity,
      transmission: controls.transmission,
      refractionBias: controls.refractionBias,
      chromatic: controls.chromatic,
      saturation: controls.saturation,
      fresnelPower: controls.fresnelPower,
      absorption: controls.absorption,
      rotationX: controls.rotationX,
      rotationY: controls.rotationY,
      rotationZ: controls.rotationZ,
      positionX: controls.positionX,
      positionY: controls.positionY,
      positionZ: controls.positionZ,
      scale: controls.scale,
      shellCount: controls.shellCount,
      shellSpread: controls.shellSpread,
      showFilaments: controls.showFilaments,
      waveAmp: controls.waveAmp,
      waveSpeed: controls.waveSpeed,
      spin: controls.spin,
      glow: controls.glow,
    }),
    [controls],
  );

  useEffect(() => {
    paramsRef.current = params;
    camRef.current = {
      x: controls.camX,
      y: controls.camY,
      z: controls.camZ,
      fov: controls.fov,
      exposure: controls.exposure,
    };
  }, [params, controls.camX, controls.camY, controls.camZ, controls.fov, controls.exposure]);

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        background: '#05040a',
        fontFamily: "'Helvetica Neue', Helvetica, Arial, sans-serif",
      }}
    >
      <div
        style={{
          position: 'absolute',
          top: 16,
          left: 16,
          zIndex: 20,
          color: 'rgba(255,255,255,0.55)',
          fontSize: 11,
          letterSpacing: '0.14em',
          textTransform: 'uppercase',
        }}
      >
        Lab · VoltLiquidArch · water spin loop
      </div>

      <Canvas
        dpr={[1, 1.85]}
        gl={{
          antialias: true,
          alpha: true,
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: C.exposure,
          outputColorSpace: THREE.SRGBColorSpace,
        }}
        camera={{ position: [C.x, C.y, C.z], fov: C.fov, near: 0.1, far: 60 }}
        onCreated={({ gl }) => {
          gl.setClearColor(0x000000, 0);
        }}
        style={{ background: 'transparent' }}
      >
        <color attach="background" args={['#05040a']} />
        <fog attach="fog" args={['#05040a', 12, 32]} />
        <CameraRig
          x={controls.camX}
          y={controls.camY}
          z={controls.camZ}
          fov={controls.fov}
          exposure={controls.exposure}
        />
        <ambientLight intensity={0.04} color="#4920CF" />
        <spotLight position={[5, 4, 6]} intensity={2.6} angle={0.28} penumbra={0.7} color="#873CFF" />
        <spotLight position={[-4, 2, 4]} intensity={1.8} angle={0.32} penumbra={0.75} color="#D746D4" />
        <spotLight position={[2, -2, 5]} intensity={1.5} angle={0.38} penumbra={0.8} color="#FF7858" />
        <VoltLiquidEnv />
        <VoltLiquidArch params={params} staticPose />
        <VoltSoftFocusFX
          intensity={controls.bloomIntensity}
          threshold={controls.bloomThreshold}
        />
        <gridHelper args={[20, 20, '#1a1230', '#100724']} position={[0, -3.8, 0]} />
        <OrbitControls makeDefault enableDamping dampingFactor={0.08} />
        <AdaptiveDpr pixelated />
      </Canvas>

      {exported ? (
        <pre
          style={{
            position: 'absolute',
            left: 16,
            bottom: 16,
            maxWidth: 420,
            maxHeight: 220,
            overflow: 'auto',
            margin: 0,
            padding: 12,
            borderRadius: 12,
            border: '1px solid rgba(255,255,255,0.1)',
            background: 'rgba(0,0,0,0.72)',
            color: '#c4b5fd',
            fontSize: 10,
            lineHeight: 1.4,
            zIndex: 20,
          }}
        >
          {exported}
        </pre>
      ) : null}
    </div>
  );
}

function CameraRig({
  x,
  y,
  z,
  fov,
  exposure,
}: {
  x: number;
  y: number;
  z: number;
  fov: number;
  exposure: number;
}) {
  const { camera, gl } = useThree();
  useEffect(() => {
    camera.position.set(x, y, z);
    if (camera instanceof THREE.PerspectiveCamera) {
      camera.fov = fov;
      camera.updateProjectionMatrix();
    }
    gl.toneMappingExposure = exposure;
  }, [camera, gl, x, y, z, fov, exposure]);
  return null;
}

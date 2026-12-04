'use client';

import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { usePointerParallax } from './hooks';

export function VoltParticleField({
  count = 900,
  radius = 3.4,
}: {
  count?: number;
  radius?: number;
}) {
  const ref = useRef<THREE.Points>(null);
  const pointer = usePointerParallax(0.5);

  const { positions, colors, speeds } = useMemo(() => {
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const speeds = new Float32Array(count);
    const cA = new THREE.Color('#a78bfa');
    const cB = new THREE.Color('#e879f9');
    const cC = new THREE.Color('#ff7a3d');
    for (let i = 0; i < count; i++) {
      const r = radius * (0.35 + Math.random() * 0.9);
      const t = Math.random() * Math.PI * 2;
      const p = Math.acos(2 * Math.random() - 1);
      positions[i * 3] = r * Math.sin(p) * Math.cos(t);
      positions[i * 3 + 1] = r * Math.sin(p) * Math.sin(t) * 0.7;
      positions[i * 3 + 2] = r * Math.cos(p);
      const mix = Math.random();
      const col = mix < 0.45 ? cA : mix < 0.8 ? cB : cC;
      colors[i * 3] = col.r;
      colors[i * 3 + 1] = col.g;
      colors[i * 3 + 2] = col.b;
      speeds[i] = 0.15 + Math.random() * 0.55;
    }
    return { positions, colors, speeds };
  }, [count, radius]);

  useFrame((state) => {
    const pts = ref.current;
    if (!pts) return;
    const t = state.clock.elapsedTime;
    const p = pointer.current;
    pts.rotation.y = t * 0.04 + p.x * 0.25;
    pts.rotation.x = p.y * 0.18;
    const arr = pts.geometry.attributes.position.array as Float32Array;
    for (let i = 0; i < count; i++) {
      const ix = i * 3 + 1;
      arr[ix] += Math.sin(t * speeds[i] + i) * 0.0008;
    }
    pts.geometry.attributes.position.needsUpdate = true;
  });

  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          count={positions.length / 3}
          array={positions}
          itemSize={3}
        />
        <bufferAttribute
          attach="attributes-color"
          count={colors.length / 3}
          array={colors}
          itemSize={3}
        />
      </bufferGeometry>
      <pointsMaterial
        size={0.025}
        vertexColors
        transparent
        opacity={0.85}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
        sizeAttenuation
      />
    </points>
  );
}

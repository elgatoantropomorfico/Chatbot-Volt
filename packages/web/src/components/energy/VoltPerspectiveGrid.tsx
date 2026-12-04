'use client';

import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

/** Malla técnica gris — sin color de marca (solo estructura). */
export function VoltPerspectiveGrid() {
  const mat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        uniforms: {
          uTime: { value: 0 },
        },
        vertexShader: /* glsl */ `
          varying vec2 vUv;
          void main() {
            vUv = uv;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }
        `,
        fragmentShader: /* glsl */ `
          uniform float uTime;
          varying vec2 vUv;
          float grid(vec2 uv, float scale) {
            vec2 g = abs(fract(uv * scale) - 0.5);
            float line = min(g.x, g.y);
            return 1.0 - smoothstep(0.0, 0.018, line);
          }
          void main() {
            vec2 uv = vUv - 0.5;
            uv.y += uTime * 0.008;
            float g1 = grid(uv, 22.0) * 0.45;
            float g2 = grid(uv, 7.0) * 0.28;
            float fade = smoothstep(0.58, 0.0, length(uv * vec2(1.05, 1.35)));
            float a = (g1 + g2) * fade;
            gl_FragColor = vec4(0.55, 0.55, 0.58, a * 0.28);
          }
        `,
      }),
    [],
  );

  const mesh = useRef<THREE.Mesh>(null);
  useFrame((_, dt) => {
    mat.uniforms.uTime.value += dt;
    if (mesh.current) mesh.current.rotation.x = -Math.PI / 2.4;
  });

  return (
    <mesh ref={mesh} position={[0, -1.45, 0]} material={mat}>
      <planeGeometry args={[30, 30, 1, 1]} />
    </mesh>
  );
}

'use client';

import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Environment, Float, MeshTransmissionMaterial } from '@react-three/drei';
import * as THREE from 'three';
import { usePointerParallax } from './hooks';

type Variant = 'core' | 'sphere' | 'orbital' | 'modular';

export function VoltGlassSculpture({
  variant = 'core',
  intensity = 1,
  lite = false,
}: {
  variant?: Variant;
  intensity?: number;
  /** Cheaper materials for card scenes */
  lite?: boolean;
}) {
  const group = useRef<THREE.Group>(null);
  const pointer = usePointerParallax(0.55);

  useFrame((state) => {
    const g = group.current;
    if (!g) return;
    const t = state.clock.elapsedTime;
    const p = pointer.current;
    g.rotation.y = t * 0.18 + p.x * 0.5;
    g.rotation.x = Math.sin(t * 0.35) * 0.15 + p.y * 0.35;
    g.position.y = Math.sin(t * 0.6) * 0.12;
    const s = 1 + Math.sin(t * 0.8) * 0.03 * intensity;
    g.scale.setScalar(s);
  });

  const torusArgs: [number, number, number, number] = [1.15, 0.08, 24, 96];

  return (
    <Float speed={1.2} rotationIntensity={0.25} floatIntensity={0.4}>
      <group ref={group}>
        <ambientLight intensity={0.35} />
        <spotLight
          position={[4, 6, 3]}
          intensity={2.4}
          angle={0.45}
          penumbra={0.7}
          color="#c4b5fd"
        />
        <spotLight
          position={[-5, -2, 4]}
          intensity={1.6}
          angle={0.5}
          penumbra={0.8}
          color="#ff7a3d"
        />
        <pointLight position={[0, 0, 2.5]} intensity={1.2} color="#e879f9" />

        {variant === 'sphere' ? <SphereMorph /> : null}
        {variant === 'orbital' ? <OrbitalNodes /> : null}
        {variant === 'modular' ? <ModularBlocks /> : null}
        {variant === 'core' ? (
          <>
            <mesh>
              <icosahedronGeometry args={[1.15, 1]} />
              {lite ? (
                <meshPhysicalMaterial
                  color="#b8a4ff"
                  transmission={0.65}
                  thickness={1.1}
                  roughness={0.18}
                  metalness={0.15}
                  transparent
                  opacity={0.92}
                  emissive="#7c3aed"
                  emissiveIntensity={0.2}
                />
              ) : (
                <MeshTransmissionMaterial
                  backside
                  samples={4}
                  resolution={256}
                  transmission={0.96}
                  roughness={0.12}
                  thickness={1.4}
                  ior={1.5}
                  chromaticAberration={0.28}
                  anisotropy={0.2}
                  distortion={0.35}
                  distortionScale={0.45}
                  temporalDistortion={0.18}
                  color="#b8a4ff"
                />
              )}
            </mesh>
            <mesh rotation={[Math.PI / 2.4, 0.3, 0.2]}>
              <torusGeometry args={torusArgs} />
              <meshStandardMaterial
                color="#ff7a3d"
                emissive="#ff7a3d"
                emissiveIntensity={0.85}
                metalness={0.7}
                roughness={0.25}
              />
            </mesh>
            <mesh rotation={[-0.5, 0.8, 1.1]}>
              <torusGeometry args={[1.35, 0.03, 16, 96]} />
              <meshStandardMaterial
                color="#e879f9"
                emissive="#e879f9"
                emissiveIntensity={0.7}
                metalness={0.6}
                roughness={0.2}
              />
            </mesh>
            <mesh>
              <icosahedronGeometry args={[0.42, 0]} />
              <meshStandardMaterial
                color="#a78bfa"
                emissive="#7c3aed"
                emissiveIntensity={1.4}
                roughness={0.2}
                metalness={0.5}
              />
            </mesh>
          </>
        ) : null}

        {!lite ? <Environment preset="city" /> : null}
      </group>
    </Float>
  );
}

function SphereMorph() {
  const ref = useRef<THREE.Points>(null);
  const count = 1400;
  const positions = useMemo(() => {
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const r = 1.4 * Math.cbrt(Math.random());
      const t = Math.random() * Math.PI * 2;
      const p = Math.acos(2 * Math.random() - 1);
      arr[i * 3] = r * Math.sin(p) * Math.cos(t);
      arr[i * 3 + 1] = r * Math.sin(p) * Math.sin(t);
      arr[i * 3 + 2] = r * Math.cos(p);
    }
    return arr;
  }, []);

  useFrame((state) => {
    if (!ref.current) return;
    ref.current.rotation.y = state.clock.elapsedTime * 0.2;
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
      </bufferGeometry>
      <pointsMaterial
        size={0.03}
        color="#c4b5fd"
        transparent
        opacity={0.9}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
}

function OrbitalNodes() {
  const nodes = useMemo(() => {
    const pts: [number, number, number][] = [
      [1.8, 0.2, 0],
      [-1.5, 0.8, 0.6],
      [0.3, -1.4, 1.1],
      [1.1, 1.2, -0.8],
      [-0.8, -0.5, -1.5],
    ];
    return pts.map((p) => {
      const v = new THREE.Vector3(...p);
      const len = v.length();
      const q = new THREE.Quaternion().setFromUnitVectors(
        new THREE.Vector3(0, 1, 0),
        v.clone().normalize(),
      );
      return { p, len, q };
    });
  }, []);

  return (
    <group>
      <mesh>
        <sphereGeometry args={[0.55, 32, 32]} />
        <meshStandardMaterial
          color="#a78bfa"
          emissive="#7c3aed"
          emissiveIntensity={1.2}
          metalness={0.4}
          roughness={0.25}
        />
      </mesh>
      {nodes.map((n, i) => (
        <group key={i}>
          <mesh position={n.p}>
            <sphereGeometry args={[0.14, 16, 16]} />
            <meshStandardMaterial
              color={i % 2 ? '#ff7a3d' : '#e879f9'}
              emissive={i % 2 ? '#ff7a3d' : '#e879f9'}
              emissiveIntensity={0.9}
            />
          </mesh>
          <mesh position={[n.p[0] / 2, n.p[1] / 2, n.p[2] / 2]} quaternion={n.q}>
            <cylinderGeometry args={[0.01, 0.01, n.len, 6]} />
            <meshBasicMaterial color="#a78bfa" transparent opacity={0.55} />
          </mesh>
        </group>
      ))}
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[1.7, 0.015, 12, 80]} />
        <meshBasicMaterial color="#c4b5fd" transparent opacity={0.4} />
      </mesh>
    </group>
  );
}

function ModularBlocks() {
  const blocks = useMemo(
    () =>
      Array.from({ length: 8 }).map((_, i) => ({
        pos: [
          ((i % 3) - 1) * 0.7,
          (Math.floor(i / 3) - 0.5) * 0.7,
          (i % 2 ? 0.35 : -0.35),
        ] as [number, number, number],
        rot: [i * 0.2, i * 0.35, i * 0.1] as [number, number, number],
      })),
    [],
  );
  const group = useRef<THREE.Group>(null);
  useFrame((s) => {
    if (!group.current) return;
    const t = s.clock.elapsedTime;
    group.current.children.forEach((child, i) => {
      child.position.y = blocks[i].pos[1] + Math.sin(t + i) * 0.08;
    });
  });
  return (
    <group ref={group}>
      {blocks.map((b, i) => (
        <mesh key={i} position={b.pos} rotation={b.rot}>
          <boxGeometry args={[0.5, 0.5, 0.5]} />
          <meshPhysicalMaterial
            color="#b8a4ff"
            transmission={0.7}
            thickness={0.6}
            roughness={0.15}
            metalness={0.1}
            transparent
            opacity={0.85}
            emissive="#7c3aed"
            emissiveIntensity={0.15}
          />
        </mesh>
      ))}
    </group>
  );
}

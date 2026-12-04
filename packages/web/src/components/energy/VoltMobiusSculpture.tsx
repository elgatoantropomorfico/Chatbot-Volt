'use client';

import { useLayoutEffect, useMemo, useRef, type RefObject } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { usePointerParallax } from './hooks';
import { LIQUID_PALETTE, VoltLiquidEnv } from './VoltLiquidEnv';

export type MobiusVariant = 'arc' | 'ribbon' | 'orbital' | 'core' | 'modular' | 'edge';

export type LiquidRibbonProps = {
  loopScale?: number;
  ribbonWidth?: number;
  ribbonThickness?: number;
  twistTurns?: number;
  /** Vertical elongation of the monumental arch (major / minor) */
  elongation?: number;
  widthVariation?: number;
  thicknessVariation?: number;
  asymmetry?: number;
  transmission?: number;
  roughness?: number;
  iridescence?: number;
  saturation?: number;
  refraction?: number;
  /** Lateral tilt in radians */
  tilt?: number;
  /** Auto-fit camera to monumental arch framing */
  frameCamera?: boolean;
  lite?: boolean;
  variant?: MobiusVariant;
};

/**
 * Monumental liquid-glass ribbon arch.
 * Vertical oval silhouette embracing UI negative space — not a diagonal swoosh,
 * not a mathematical Möbius, not a hollow tube.
 */
export function VoltMobiusSculpture({
  variant = 'arc',
  lite = false,
  loopScale = 1,
  ribbonWidth = 0.48,
  ribbonThickness = 0.09,
  twistTurns = 0.42,
  elongation = 1.9,
  widthVariation = 0.38,
  thicknessVariation = 0.45,
  asymmetry = 0.16,
  transmission = 0.94,
  roughness = 0.06,
  iridescence = 1,
  saturation = 1.15,
  refraction = 1.32,
  tilt = 0.18,
  frameCamera = false,
}: LiquidRibbonProps) {
  const group = useRef<THREE.Group>(null);
  const pointer = usePointerParallax(0.08);

  useFrame((state) => {
    const g = group.current;
    if (!g) return;
    const t = state.clock.elapsedTime;
    const p = pointer.current;
    // Subtle breath only — orientation stays monumental / vertical
    g.rotation.y = tilt * 0.35 + Math.sin(t * 0.1) * 0.04 + p.x * 0.06;
    g.rotation.x = 0.08 + Math.sin(t * 0.14) * 0.025 + p.y * 0.04;
    g.rotation.z = -tilt + Math.sin(t * 0.09) * 0.02;
    g.position.y = Math.sin(t * 0.28) * 0.025;
  });

  const isHeroArc = variant === 'arc';
  const openBottom = isHeroArc; // horseshoe: bottom open so content sits in the void

  return (
    <group ref={group} scale={loopScale}>
      <LiquidLights />
      {!lite ? <VoltLiquidEnv /> : <VoltLiquidEnv lite />}
      <LiquidRibbonMesh
        lite={lite}
        ribbonWidth={ribbonWidth}
        ribbonThickness={ribbonThickness}
        twistTurns={twistTurns}
        elongation={elongation}
        widthVariation={widthVariation}
        thicknessVariation={thicknessVariation}
        asymmetry={asymmetry}
        transmission={transmission}
        roughness={roughness}
        iridescence={iridescence}
        saturation={saturation}
        refraction={refraction}
        openBottom={openBottom || variant === 'edge'}
        closedLoop={variant === 'ribbon' || variant === 'core' || variant === 'modular'}
        orbital={variant === 'orbital'}
      />
      {frameCamera && isHeroArc ? <HeroArchFraming target={group} /> : null}
    </group>
  );
}

function LiquidLights() {
  return (
    <>
      <ambientLight intensity={0.08} color={LIQUID_PALETTE.deepViolet} />
      {/* Narrow specular streaks — colored, never white */}
      <spotLight
        position={[4.5, 3.5, 5]}
        intensity={2.8}
        angle={0.28}
        penumbra={0.65}
        color={LIQUID_PALETTE.electricViolet}
        castShadow={false}
      />
      <spotLight
        position={[-4.2, 1.5, 4]}
        intensity={1.9}
        angle={0.32}
        penumbra={0.7}
        color={LIQUID_PALETTE.magenta}
      />
      <spotLight
        position={[1.5, -2.5, 3.5]}
        intensity={1.5}
        angle={0.35}
        penumbra={0.75}
        color={LIQUID_PALETTE.coral}
      />
      <pointLight position={[0, 3.2, -2]} intensity={0.9} color={LIQUID_PALETTE.deepViolet} />
      <pointLight position={[2.5, 0.5, 2]} intensity={0.55} color={LIQUID_PALETTE.coral} />
    </>
  );
}

/**
 * Vertical monumental arch / horseshoe.
 * Apex at +Y, arms descending to bottom corners — negative space in the center.
 */
function createMonumentalArchCurve({
  elongation,
  asymmetry,
  openBottom,
  points = 260,
}: {
  elongation: number;
  asymmetry: number;
  openBottom: boolean;
  points?: number;
}) {
  const pts: THREE.Vector3[] = [];
  // Horizontal radius smaller, vertical larger → standing oval / arch
  const rx = 1.55;
  const ry = 1.55 * elongation;

  // Open horseshoe: sweep leaving a gap at the bottom for UI
  const uStart = openBottom ? -Math.PI * 0.72 : 0;
  const uEnd = openBottom ? Math.PI * 0.72 : Math.PI * 2;

  for (let i = 0; i <= points; i++) {
    const t = i / points;
    const u = uStart + (uEnd - uStart) * t;

    const organic =
      1 +
      asymmetry * 0.45 * Math.sin(u * 2.2) +
      asymmetry * 0.28 * Math.cos(u * 3.4) +
      asymmetry * 0.12 * Math.sin(u * 5.5);

    // u=0 → top apex (cos), arms go left/right as sin grows
    const x = Math.sin(u) * rx * organic;
    const y = Math.cos(u) * ry * organic;
    const z =
      Math.sin(u * 1.5) * 0.38 * (0.65 + asymmetry) +
      Math.cos(u * 2.8) * 0.16 * asymmetry +
      // push sides slightly toward camera for depth
      Math.abs(Math.sin(u)) * 0.22;

    pts.push(new THREE.Vector3(x, y, z));
  }

  return new THREE.CatmullRomCurve3(pts, !openBottom, 'catmullrom', 0.42);
}

function buildSweptRibbon(
  curve: THREE.CatmullRomCurve3,
  {
    width,
    thickness,
    segments,
    radial = 28,
    closed,
    twistTurns,
    widthVariation,
    thicknessVariation,
  }: {
    width: number;
    thickness: number;
    segments: number;
    radial?: number;
    closed: boolean;
    twistTurns: number;
    widthVariation: number;
    thicknessVariation: number;
  },
) {
  const frames = curve.computeFrenetFrames(segments, closed);
  const positions: number[] = [];
  const normals: number[] = [];
  const uvs: number[] = [];
  const ringCount = closed ? segments : segments + 1;

  for (let i = 0; i < ringCount; i++) {
    const t = i / segments;
    const p = curve.getPointAt(Math.min(Math.max(closed ? (i % segments) / segments : t, 0), 0.9999));
    const fi = Math.min(i, frames.normals.length - 1);
    const normal = frames.normals[fi].clone();
    const binormal = frames.binormals[fi].clone();

    // Non-uniform twist — membrane feel
    const twist =
      (t + 0.1 * Math.sin(t * Math.PI * 3) + 0.05 * Math.cos(t * Math.PI * 5)) * Math.PI * 2 * twistTurns;
    const c = Math.cos(twist);
    const s = Math.sin(twist);
    const wDir = normal.clone().multiplyScalar(c).addScaledVector(binormal, s).normalize();
    const tDir = normal.clone().multiplyScalar(-s).addScaledVector(binormal, c).normalize();

    // Thin membrane zones vs thicker refractive bulbs
    const wMul =
      1 +
      widthVariation * Math.sin(t * Math.PI * 2.4) +
      widthVariation * 0.55 * Math.sin(t * Math.PI * 5.2);
    const thMul =
      1 +
      thicknessVariation * Math.cos(t * Math.PI * 3.1) +
      thicknessVariation * 0.4 * Math.sin(t * Math.PI * 7);
    // Clamp so membranes get very thin but never zero
    const hw = (width * 0.5) * Math.max(0.45, wMul);
    const ht = (thickness * 0.5) * Math.max(0.28, thMul);

    for (let j = 0; j < radial; j++) {
      const a = (j / radial) * Math.PI * 2;
      // Soft superellipse → rounded liquid profile (not hard rectangle)
      const n = 2.2;
      const ox = Math.sign(Math.cos(a)) * Math.pow(Math.abs(Math.cos(a)), 2 / n) * hw;
      const oy = Math.sign(Math.sin(a)) * Math.pow(Math.abs(Math.sin(a)), 2 / n) * ht;
      const v = p.clone().addScaledVector(wDir, ox).addScaledVector(tDir, oy);
      positions.push(v.x, v.y, v.z);
      const nn = wDir
        .clone()
        .multiplyScalar(Math.cos(a) / Math.max(hw, 1e-4))
        .addScaledVector(tDir, Math.sin(a) / Math.max(ht, 1e-4));
      if (nn.lengthSq() > 1e-8) nn.normalize();
      else nn.copy(tDir);
      normals.push(nn.x, nn.y, nn.z);
      uvs.push(t, j / radial);
    }
  }

  const indices: number[] = [];
  const R = radial;
  const quads = closed ? segments : segments;
  for (let i = 0; i < quads; i++) {
    const a = i * R;
    const b = closed ? ((i + 1) % segments) * R : (i + 1) * R;
    for (let j = 0; j < R; j++) {
      const j2 = (j + 1) % R;
      indices.push(a + j, b + j, b + j2, a + j, b + j2, a + j2);
    }
  }

  if (!closed) {
    const cap = (base: number, outward: THREE.Vector3) => {
      const center = positions.length / 3;
      let cx = 0;
      let cy = 0;
      let cz = 0;
      for (let j = 0; j < R; j++) {
        cx += positions[(base + j) * 3];
        cy += positions[(base + j) * 3 + 1];
        cz += positions[(base + j) * 3 + 2];
      }
      cx /= R;
      cy /= R;
      cz /= R;
      positions.push(cx, cy, cz);
      normals.push(outward.x, outward.y, outward.z);
      uvs.push(0.5, 0.5);
      for (let j = 0; j < R; j++) indices.push(center, base + j, base + ((j + 1) % R));
    };
    cap(0, curve.getTangentAt(0).normalize().multiplyScalar(-1));
    cap(segments * R, curve.getTangentAt(0.999).normalize());
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

function LiquidGlassMaterial({
  lite,
  transmission,
  roughness,
  iridescence,
  saturation,
  refraction,
}: {
  lite: boolean;
  transmission: number;
  roughness: number;
  iridescence: number;
  saturation: number;
  refraction: number;
}) {
  // Base tint pulled toward electric violet — reflections come from colored env
  const base = useMemo(() => {
    const c = new THREE.Color(LIQUID_PALETTE.electricViolet);
    c.lerp(new THREE.Color('#c4b5fd'), 0.35);
    c.multiplyScalar(0.55 + saturation * 0.2);
    return c;
  }, [saturation]);

  return (
    <meshPhysicalMaterial
      color={base}
      metalness={0}
      roughness={lite ? Math.max(roughness, 0.1) : roughness}
      transmission={lite ? Math.min(transmission, 0.72) : transmission}
      thickness={lite ? 0.7 : 1.35}
      ior={refraction}
      transparent
      opacity={1}
      clearcoat={1}
      clearcoatRoughness={0.04}
      reflectivity={0.55}
      iridescence={iridescence}
      iridescenceIOR={1.4}
      iridescenceThicknessRange={[80, 420]}
      attenuationColor={LIQUID_PALETTE.deepViolet}
      attenuationDistance={1.6}
      envMapIntensity={1.05}
      sheen={0.85}
      sheenRoughness={0.28}
      sheenColor={LIQUID_PALETTE.magenta}
      emissive={LIQUID_PALETTE.violetBlack}
      emissiveIntensity={0.15}
      specularIntensity={0.7}
      specularColor={LIQUID_PALETTE.electricViolet}
    />
  );
}

function LiquidRibbonMesh({
  lite,
  ribbonWidth,
  ribbonThickness,
  twistTurns,
  elongation,
  widthVariation,
  thicknessVariation,
  asymmetry,
  transmission,
  roughness,
  iridescence,
  saturation,
  refraction,
  openBottom,
  closedLoop,
  orbital,
}: {
  lite: boolean;
  ribbonWidth: number;
  ribbonThickness: number;
  twistTurns: number;
  elongation: number;
  widthVariation: number;
  thicknessVariation: number;
  asymmetry: number;
  transmission: number;
  roughness: number;
  iridescence: number;
  saturation: number;
  refraction: number;
  openBottom: boolean;
  closedLoop: boolean;
  orbital: boolean;
}) {
  const geo = useMemo(() => {
    const curve = createMonumentalArchCurve({
      elongation: closedLoop ? elongation * 0.85 : elongation,
      asymmetry,
      openBottom: openBottom && !closedLoop && !orbital,
      points: lite ? 160 : 300,
    });
    return buildSweptRibbon(curve, {
      width: ribbonWidth,
      thickness: ribbonThickness,
      segments: lite ? 160 : 320,
      radial: lite ? 16 : 32,
      closed: closedLoop || orbital,
      twistTurns,
      widthVariation,
      thicknessVariation,
    });
  }, [
    lite,
    ribbonWidth,
    ribbonThickness,
    twistTurns,
    elongation,
    widthVariation,
    thicknessVariation,
    asymmetry,
    openBottom,
    closedLoop,
    orbital,
  ]);

  const core = useMemo(() => {
    const curve = createMonumentalArchCurve({
      elongation,
      asymmetry: asymmetry * 0.7,
      openBottom: openBottom && !closedLoop,
      points: lite ? 90 : 160,
    });
    return buildSweptRibbon(curve, {
      width: ribbonWidth * 0.18,
      thickness: ribbonThickness * 0.4,
      segments: lite ? 90 : 160,
      radial: 12,
      closed: closedLoop,
      twistTurns,
      widthVariation: widthVariation * 0.4,
      thicknessVariation: thicknessVariation * 0.3,
    });
  }, [
    lite,
    ribbonWidth,
    ribbonThickness,
    twistTurns,
    elongation,
    widthVariation,
    thicknessVariation,
    asymmetry,
    openBottom,
    closedLoop,
  ]);

  if (orbital) {
    return (
      <group>
        <mesh>
          <sphereGeometry args={[0.5, lite ? 40 : 80, lite ? 40 : 80]} />
          <meshPhysicalMaterial
            color={LIQUID_PALETTE.violetBlack}
            metalness={0.7}
            roughness={0.25}
            clearcoat={1}
          />
        </mesh>
        <mesh geometry={geo} scale={0.72}>
          <LiquidGlassMaterial
            lite={lite}
            transmission={transmission}
            roughness={roughness}
            iridescence={iridescence}
            saturation={saturation}
            refraction={refraction}
          />
        </mesh>
      </group>
    );
  }

  return (
    <group>
      <mesh geometry={geo}>
        <LiquidGlassMaterial
          lite={lite}
          transmission={transmission}
          roughness={roughness}
          iridescence={iridescence}
          saturation={saturation}
          refraction={refraction}
        />
      </mesh>
      {/* Longitudinal luminous caustics following the ribbon */}
      <mesh geometry={core}>
        <meshBasicMaterial
          color={LIQUID_PALETTE.electricViolet}
          transparent
          opacity={0.35}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </mesh>
      <mesh geometry={core} scale={0.9}>
        <meshBasicMaterial
          color={LIQUID_PALETTE.coral}
          transparent
          opacity={0.18}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </mesh>
      <mesh geometry={core} scale={1.05}>
        <meshBasicMaterial
          color={LIQUID_PALETTE.magenta}
          transparent
          opacity={0.12}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </mesh>
    </group>
  );
}

/** Fit camera so apex ~10–15% from top, arms toward bottom edges, UI void centered. */
function HeroArchFraming({ target }: { target: RefObject<THREE.Group | null> }) {
  const { camera, size } = useThree();
  const fitted = useRef(false);

  useLayoutEffect(() => {
    fitted.current = false;
  }, [size.width, size.height]);

  useFrame(() => {
    const g = target.current;
    if (!g || fitted.current) return;
    // Wait one frame for geometry
    const box = new THREE.Box3().setFromObject(g);
    if (box.isEmpty()) return;

    const center = box.getCenter(new THREE.Vector3());
    const boxSize = box.getSize(new THREE.Vector3());
    // Bias lookAt slightly below geometric center so title sits in the void
    const look = center.clone();
    look.y -= boxSize.y * 0.08;

    const persp = camera as THREE.PerspectiveCamera;
    const fov = THREE.MathUtils.degToRad(persp.fov);
    const fitHeight = boxSize.y * 1.05;
    const fitWidth = boxSize.x * 1.15;
    const distH = fitHeight / (2 * Math.tan(fov / 2));
    const distW = fitWidth / (2 * Math.tan(fov / 2) * persp.aspect);
    const dist = Math.max(distH, distW) * 0.92;

    persp.position.set(center.x * 0.15, center.y * 0.05, dist);
    persp.near = 0.1;
    persp.far = dist * 8;
    persp.lookAt(look);
    persp.updateProjectionMatrix();
    fitted.current = true;
  });

  return null;
}

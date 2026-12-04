import * as THREE from 'three';

export type LiquidArchGeomParams = {
  /** World-ish width of the panoramic arch */
  archWidth: number;
  /** World-ish height to apex */
  archHeight: number;
  /** Forward depth / perspective thickness of the volume */
  archDepth: number;
  /** Nominal ribbon half-width */
  ribbonWidth: number;
  /** Nominal membrane thickness */
  surfaceThickness: number;
  /** Extra bend of the horseshoe (0–1) */
  curvature: number;
  /** Twist along the path (turns) */
  torsion: number;
  /** Organic undulation amount */
  undulation: number;
  /** Longitudinal width variation */
  widthVariation: number;
  /** Longitudinal thickness variation */
  thicknessVariation: number;
  segmentsU?: number;
  segmentsV?: number;
};

/**
 * Parametric liquid membrane arch (horseshoe).
 * u ∈ [0,1] along the panoramic curve; v ∈ [0,1] across a rounded cross-section.
 * Not an extrusion — a continuous subdivided surface with organic deformation.
 */
export function buildLiquidArchGeometry(p: LiquidArchGeomParams): THREE.BufferGeometry {
  const {
    archWidth,
    archHeight,
    archDepth,
    ribbonWidth,
    surfaceThickness,
    curvature,
    torsion,
    undulation,
    widthVariation,
    thicknessVariation,
    segmentsU = 220,
    segmentsV = 36,
  } = p;

  const positions: number[] = [];
  const normals: number[] = [];
  const uvs: number[] = [];

  // Sample centerline + frames first for stable Frenet-like offsets
  const centerline: THREE.Vector3[] = [];
  const tangents: THREE.Vector3[] = [];

  for (let i = 0; i <= segmentsU; i++) {
    const u = i / segmentsU;
    centerline.push(sampleCenter(u, archWidth, archHeight, archDepth, curvature, undulation));
  }
  for (let i = 0; i <= segmentsU; i++) {
    const a = centerline[Math.max(0, i - 1)];
    const b = centerline[Math.min(segmentsU, i + 1)];
    tangents.push(b.clone().sub(a).normalize());
  }

  const up = new THREE.Vector3(0, 1, 0);
  const normalsF: THREE.Vector3[] = [];
  const binormalsF: THREE.Vector3[] = [];
  for (let i = 0; i <= segmentsU; i++) {
    const T = tangents[i];
    let N = new THREE.Vector3().crossVectors(T, up);
    if (N.lengthSq() < 1e-6) N = new THREE.Vector3().crossVectors(T, new THREE.Vector3(1, 0, 0));
    N.normalize();
    const B = new THREE.Vector3().crossVectors(T, N).normalize();
    // Progressive torsion
    const twist = uTwist(i / segmentsU, torsion);
    const c = Math.cos(twist);
    const s = Math.sin(twist);
    const N2 = N.clone().multiplyScalar(c).addScaledVector(B, s).normalize();
    const B2 = N.clone().multiplyScalar(-s).addScaledVector(B, c).normalize();
    normalsF.push(N2);
    binormalsF.push(B2);
  }

  for (let i = 0; i <= segmentsU; i++) {
    const u = i / segmentsU;
    const C = centerline[i];
    const N = normalsF[i];
    const B = binormalsF[i];

    const wMul =
      1 +
      widthVariation * Math.sin(u * Math.PI * 2.3) +
      widthVariation * 0.45 * Math.sin(u * Math.PI * 5.1);
    const tMul =
      1 +
      thicknessVariation * Math.cos(u * Math.PI * 3.2) +
      thicknessVariation * 0.4 * Math.sin(u * Math.PI * 7.0);

    const hw = ribbonWidth * Math.max(0.4, wMul);
    const ht = surfaceThickness * Math.max(0.25, tMul);

    for (let j = 0; j <= segmentsV; j++) {
      const v = j / segmentsV;
      const a = v * Math.PI * 2;
      // Rounded / soft superellipse cross-section (liquid membrane, not rectangle)
      const k = 2.35;
      const ox = Math.sign(Math.cos(a)) * Math.pow(Math.abs(Math.cos(a)), 2 / k) * hw;
      const oy = Math.sign(Math.sin(a)) * Math.pow(Math.abs(Math.sin(a)), 2 / k) * ht;

      // Organic vertex jitter — water membrane micro-deformation
      const wave =
        undulation *
        0.08 *
        Math.sin(u * Math.PI * 8.0 + v * Math.PI * 4.0) *
        Math.sin(u * Math.PI * 3.0);

      const P = C.clone()
        .addScaledVector(N, ox * (1 + wave))
        .addScaledVector(B, oy * (1 + wave * 0.6));

      positions.push(P.x, P.y, P.z);
      // Approx normal outward from cross-section
      const nrm = N.clone()
        .multiplyScalar(Math.cos(a))
        .addScaledVector(B, Math.sin(a))
        .normalize();
      normals.push(nrm.x, nrm.y, nrm.z);
      uvs.push(u, v);
    }
  }

  const indices: number[] = [];
  const stride = segmentsV + 1;
  for (let i = 0; i < segmentsU; i++) {
    for (let j = 0; j < segmentsV; j++) {
      const a = i * stride + j;
      const b = a + stride;
      indices.push(a, b, a + 1, b, b + 1, a + 1);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

/** Filament curve — thin liquid strand following the arch */
export function buildFilamentGeometry(
  p: Pick<LiquidArchGeomParams, 'archWidth' | 'archHeight' | 'archDepth' | 'curvature' | 'undulation'> & {
    radius?: number;
    segments?: number;
    radial?: number;
    offset?: number;
  },
): THREE.BufferGeometry {
  const segs = p.segments ?? 160;
  const radial = p.radial ?? 10;
  const radius = p.radius ?? 0.025;
  const offset = p.offset ?? 0.12;
  const curvePts: THREE.Vector3[] = [];
  for (let i = 0; i <= segs; i++) {
    const u = i / segs;
    const c = sampleCenter(u, p.archWidth, p.archHeight, p.archDepth, p.curvature, p.undulation);
    c.z += offset;
    curvePts.push(c);
  }
  const curve = new THREE.CatmullRomCurve3(curvePts, false, 'catmullrom', 0.4);
  return new THREE.TubeGeometry(curve, segs, radius, radial, false);
}

function uTwist(u: number, torsion: number) {
  return (u + 0.08 * Math.sin(u * Math.PI * 2)) * Math.PI * 2 * torsion;
}

function sampleCenter(
  u: number,
  archWidth: number,
  archHeight: number,
  archDepth: number,
  curvature: number,
  undulation: number,
) {
  // Panoramic horseshoe: apex at top, arms toward bottom corners
  const span = Math.PI * (0.78 + curvature * 0.18);
  const theta = -span + u * span * 2;
  const organic =
    1 +
    undulation * 0.12 * Math.sin(theta * 2.2) +
    undulation * 0.07 * Math.cos(theta * 3.5);

  const x = Math.sin(theta) * archWidth * organic;
  const y = Math.cos(theta) * archHeight * organic;
  const z =
    Math.sin(theta * 1.4) * archDepth * 0.55 +
    Math.cos(theta * 2.6) * archDepth * 0.18 * undulation +
    Math.abs(Math.sin(theta)) * archDepth * 0.25;

  return new THREE.Vector3(x, y, z);
}

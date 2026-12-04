import * as THREE from 'three';

/** Reflection / absorption palette */
export const ARCH_PALETTE = {
  violetBlack: new THREE.Color('#100724'),
  deepViolet: new THREE.Color('#4920CF'),
  electricViolet: new THREE.Color('#873CFF'),
  magenta: new THREE.Color('#D746D4'),
  coral: new THREE.Color('#FF7858'),
};

/**
 * Vertex: looping undulatory deformation — water spinning on itself.
 * Object stays anchored; surface breathes / shears along the ring.
 */
export const liquidArchVertexShader = /* glsl */ `
  uniform float uTime;
  uniform float uWaveAmp;
  uniform float uWaveSpeed;
  uniform float uSpin;

  varying vec3 vWorldPos;
  varying vec3 vNormal;
  varying vec3 vViewDir;
  varying vec2 vUv;
  varying float vAlong;
  varying float vAcross;
  varying float vPulse;

  void main() {
    vUv = uv;
    vAlong = uv.x;
    vAcross = uv.y;

    float t = uTime * uWaveSpeed;

    // Traveling wave around the ring (closed loop feel)
    float flow = vAlong * 6.28318530718 + t * uSpin;
    float ripple =
      sin(flow) * 0.55 +
      sin(flow * 2.0 + vAcross * 6.28318530718) * 0.28 +
      sin(flow * 3.5 - t * 1.3) * 0.17;

    // Membrane breathing across section
    float breathe = sin(t * 1.1 + vAlong * 9.0) * 0.5 + 0.5;
    float thicken = 1.0 + ripple * 0.12 * (0.55 + breathe * 0.45);

    vec3 n = normalize(normal);
    vec3 pos = position;
    // Primary radial undulation — keeps centroid, deforms surface
    pos += n * ripple * uWaveAmp;
    // Shear along the ribbon (spinning liquid)
    pos += normalize(cross(n, vec3(0.0, 1.0, 0.15))) * sin(flow * 0.5) * uWaveAmp * 0.35;
    // Slight scale of cross-section
    pos += n * (thicken - 1.0) * length(position) * 0.002;

    vPulse = abs(ripple);

    vec4 world = modelMatrix * vec4(pos, 1.0);
    vWorldPos = world.xyz;
    vNormal = normalize(mat3(modelMatrix) * n);
    vViewDir = normalize(cameraPosition - world.xyz);
    gl_Position = projectionMatrix * viewMatrix * world;
  }
`;

export const liquidArchFragmentShader = /* glsl */ `
  precision highp float;

  varying vec3 vWorldPos;
  varying vec3 vNormal;
  varying vec3 vViewDir;
  varying vec2 vUv;
  varying float vAlong;
  varying float vAcross;
  varying float vPulse;

  uniform float uOpacity;
  uniform float uTransmission;
  uniform float uFresnelPower;
  uniform float uChromatic;
  uniform float uAbsorption;
  uniform float uSaturation;
  uniform float uGlow;
  uniform float uTime;
  uniform vec3 uColorDeep;
  uniform vec3 uColorElectric;
  uniform vec3 uColorMagenta;
  uniform vec3 uColorCoral;
  uniform vec3 uColorDark;

  float fresnelSchlick(float cosTheta, float f0) {
    return f0 + (1.0 - f0) * pow(clamp(1.0 - cosTheta, 0.0, 1.0), uFresnelPower);
  }

  void main() {
    vec3 N = normalize(vNormal);
    vec3 V = normalize(vViewDir);
    float ndv = abs(dot(N, V));

    // Iridescent travel that spins around the ring
    float travel = fract(vAlong * 1.35 - uTime * 0.08 + 0.12 * sin(vAlong * 14.0 + uTime * 0.4));
    vec3 bandA = mix(uColorDeep, uColorElectric, smoothstep(0.0, 0.3, travel));
    vec3 bandB = mix(uColorElectric, uColorMagenta, smoothstep(0.2, 0.55, travel));
    vec3 bandC = mix(uColorMagenta, uColorCoral, smoothstep(0.5, 0.85, travel));
    vec3 bandD = mix(uColorCoral, uColorElectric, smoothstep(0.8, 1.0, travel));
    vec3 irid = mix(bandA, bandB, 0.5);
    irid = mix(irid, bandC, smoothstep(0.35, 0.75, travel));
    irid = mix(irid, bandD, smoothstep(0.7, 1.0, travel));

    // Thin-film interference — hyper saturated
    float film = 0.5 + 0.5 * sin(vAcross * 22.0 + vAlong * 11.0 + ndv * 8.0 + uTime * 0.6);
    float film2 = 0.5 + 0.5 * cos(vAcross * 13.0 - vAlong * 17.0 + uTime * 0.35);
    irid = mix(irid, uColorCoral, film * 0.28 * uSaturation);
    irid = mix(irid, uColorElectric, film2 * 0.32 * uSaturation);
    irid = mix(irid, uColorMagenta, (1.0 - film) * film2 * 0.2 * uSaturation);

    // Chromatic fringe at grazing angles
    float fringe = pow(1.0 - ndv, 1.8) * uChromatic;
    vec3 chroma = irid;
    chroma.r += fringe * 0.55;
    chroma.b += fringe * 0.4;
    chroma.g += fringe * 0.08;
    chroma = mix(chroma, uColorCoral, fringe * 0.25);

    float F = fresnelSchlick(ndv, 0.06);
    vec3 refl = chroma * (0.65 + 1.1 * F) * uSaturation;

    float membrane = 1.0 - abs(vAcross * 2.0 - 1.0);
    membrane = pow(clamp(membrane, 0.0, 1.0), 0.55);
    float absorb = exp(-uAbsorption * (0.25 + 0.9 * (1.0 - membrane)));
    vec3 transmitted = mix(uColorDark, chroma * 1.15, absorb * uTransmission);

    // Halo pegado al núcleo — pulse amortiguado (evita parpadeo con bloom)
    float coreProx = clamp(membrane * 0.55 + pow(F, 0.55) * 0.45, 0.0, 1.0);
    float pulseStable = mix(0.92, 1.0, smoothstep(0.0, 1.0, vPulse));
    float glowMask =
      exp(-pow(1.0 - coreProx, 2.0) * 5.5) * (0.72 + pulseStable * 0.18);
    vec3 glow =
      uColorElectric * glowMask * uGlow * 0.72 +
      uColorMagenta * glowMask * uGlow * 0.32 +
      uColorCoral * pow(F, 1.35) * uGlow * 0.38;

    float darken = smoothstep(0.1, 0.5, 1.0 - ndv) * 0.22;
    vec3 color = mix(transmitted, refl, F * 0.9);
    color = mix(color, uColorDark, darken * 0.4);
    color += glow;
    color *= 0.85 + 0.45 * uSaturation;

    // Soft core caustic — gaussian light thread (no hard stroke)
    float filaDist = abs(vAcross - 0.5) * 2.0;
    float fila = exp(-filaDist * filaDist * 14.0);
    float filaFlow = 0.5 + 0.5 * sin(vAlong * 28.0 - uTime * 2.2);
    color += uColorElectric * fila * filaFlow * (0.22 + uGlow * 0.14);
    color += uColorCoral * fila * (1.0 - filaFlow) * 0.12;

    // Silueta estable — fwidth capado para no temblar con la deformación
    float rimSoft = smoothstep(0.0, 0.95, F);
    float membraneSoft = smoothstep(0.0, 1.0, membrane);
    float alphaCore = mix(0.02, 0.72, rimSoft * 0.4 + membraneSoft * 0.45 + glowMask * 0.15);
    float w = min(fwidth(ndv) + fwidth(membrane) + fwidth(F), 0.08);
    float toCore = clamp(ndv * 1.05 + membrane * 0.5 + F * 0.2, 0.0, 1.0);
    float edgeExp = 1.0 - exp(-toCore * (1.05 + w * 10.0));
    float edgeFeather = smoothstep(0.0, 0.5 + w * 12.0, ndv + membrane * 0.35);
    float edgeGauss = exp(-pow(1.0 - toCore, 2.0) * 1.65);
    float softMask = edgeExp * edgeFeather * mix(0.55, 1.0, edgeGauss);
    float alpha = uOpacity * alphaCore * mix(0.0, 1.0, softMask);
    // Sin modular alpha con pulse (esa era la fuente del parpadeo)
    alpha = pow(clamp(alpha, 0.0, 1.0), 1.22);
    alpha = clamp(alpha, 0.0, 0.68);

    gl_FragColor = vec4(color, alpha);
  }
`;

export function createLiquidArchMaterial(overrides?: {
  opacity?: number;
  transmission?: number;
  saturation?: number;
  glow?: number;
  waveAmp?: number;
  waveSpeed?: number;
  spin?: number;
}) {
  return new THREE.ShaderMaterial({
    uniforms: {
      uOpacity: { value: overrides?.opacity ?? 0.86 },
      uTransmission: { value: overrides?.transmission ?? 0.91 },
      uFresnelPower: { value: 3.95 },
      uChromatic: { value: 1.48 },
      uAbsorption: { value: 1.84 },
      uSaturation: { value: overrides?.saturation ?? 2.0 },
      uGlow: { value: overrides?.glow ?? 1.35 },
      uTime: { value: 0 },
      uWaveAmp: { value: overrides?.waveAmp ?? 0.085 },
      uWaveSpeed: { value: overrides?.waveSpeed ?? 1.0 },
      uSpin: { value: overrides?.spin ?? 1.25 },
      uColorDeep: { value: ARCH_PALETTE.deepViolet.clone() },
      uColorElectric: { value: ARCH_PALETTE.electricViolet.clone() },
      uColorMagenta: { value: ARCH_PALETTE.magenta.clone() },
      uColorCoral: { value: ARCH_PALETTE.coral.clone() },
      uColorDark: { value: ARCH_PALETTE.violetBlack.clone() },
    },
    vertexShader: liquidArchVertexShader,
    fragmentShader: liquidArchFragmentShader,
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: THREE.NormalBlending,
  });
}

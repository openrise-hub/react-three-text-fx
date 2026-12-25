import * as THREE from "three";

export type FerrofluidMaterialOptions = {
  color: THREE.ColorRepresentation;
  accentColor: THREE.ColorRepresentation;
  spikeHeight: number;
  spikeFrequency: number;
  fieldRadius: number;
};

type ShaderLike = {
  uniforms: Record<string, { value: unknown }>;
  vertexShader: string;
  fragmentShader: string;
};

const VERTEX_FUNCTIONS = `
float ferroSpikeField(vec3 p, float t, float freq, vec2 pointer, float radius) {
  float waveA = sin(p.x * freq + t * 2.1) * cos(p.y * freq * 1.15 - t * 1.6);
  float waveB = sin((p.x * 0.7 - p.y * 0.9) * freq * 1.45 + t * 2.7);
  float ridged = pow(max(0.0, abs(waveA * 0.65 + waveB * 0.45)), 2.2);
  float dist = length(p.xy - pointer);
  float attract = exp(-(dist * dist) / max(100.0, radius * radius));
  return ridged * (0.45 + 1.35 * attract);
}
`;

export function patchFerrofluidVertexShader(vertexShader: string): string {
  return vertexShader
    .replace(
      "#include <common>",
      [
        "#include <common>",
        "attribute vec3 aSmoothNormal;",
        "uniform float uTime;",
        "uniform float uReducedMotion;",
        "uniform float uSpikeHeight;",
        "uniform float uSpikeFrequency;",
        "uniform float uFieldRadius;",
        "uniform float uPulse;",
        "uniform vec2 uPointer;",
        "varying float vSpikeAmount;",
        VERTEX_FUNCTIONS,
      ].join("\n"),
    )
    .replace(
      "#include <beginnormal_vertex>",
      [
        "#include <beginnormal_vertex>",
        "float fTime = uReducedMotion > 0.5 ? 0.0 : uTime;",
        "float fFreq = max(0.02, uSpikeFrequency);",
        "float fAmp = uSpikeHeight * (1.0 + uPulse * 0.9);",
        "float fEps = 1.5;",
        "float fBase = ferroSpikeField(position, fTime, fFreq, uPointer, uFieldRadius);",
        "float fDx = ferroSpikeField(position + vec3(fEps, 0.0, 0.0), fTime, fFreq, uPointer, uFieldRadius) - fBase;",
        "float fDy = ferroSpikeField(position + vec3(0.0, fEps, 0.0), fTime, fFreq, uPointer, uFieldRadius) - fBase;",
        "vec3 fSafeNorm = length(aSmoothNormal) > 0.0001 ? normalize(aSmoothNormal) : normalize(objectNormal);",
        "objectNormal = normalize(fSafeNorm - vec3(fDx, fDy, 0.0) * fAmp * 0.25);",
      ].join("\n"),
    )
    .replace(
      "#include <begin_vertex>",
      [
        "#include <begin_vertex>",
        "vSpikeAmount = clamp(fBase * (1.0 + uPulse * 0.9), 0.0, 1.5);",
        "transformed += fSafeNorm * (fBase * fAmp);",
      ].join("\n"),
    );
}

export function patchFerrofluidFragmentShader(fragmentShader: string): string {
  return fragmentShader
    .replace(
      "#include <common>",
      ["#include <common>", "uniform vec3 uAccentColor;", "varying float vSpikeAmount;"].join("\n"),
    )
    .replace(
      "#include <emissivemap_fragment>",
      [
        "#include <emissivemap_fragment>",
        "float tipGlow = smoothstep(0.55, 1.35, vSpikeAmount);",
        "totalEmissiveRadiance += uAccentColor * (tipGlow * 0.55);",
      ].join("\n"),
    );
}

export function createFerrofluidMaterial(
  options: FerrofluidMaterialOptions,
): THREE.MeshPhysicalMaterial {
  const material = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(options.color),
    metalness: 0.95,
    roughness: 0.14,
    clearcoat: 1,
    clearcoatRoughness: 0.08,
    side: THREE.DoubleSide,
  });

  const uniforms = {
    uTime: { value: 0 },
    uReducedMotion: { value: 0 },
    uSpikeHeight: {
      value: Number.isFinite(options.spikeHeight) ? options.spikeHeight : 9,
    },
    uSpikeFrequency: {
      value: Number.isFinite(options.spikeFrequency) ? options.spikeFrequency : 0.09,
    },
    uFieldRadius: {
      value: Number.isFinite(options.fieldRadius) ? options.fieldRadius : 110,
    },
    uPulse: { value: 0 },
    uPointer: { value: new THREE.Vector2(0, 0) },
    uAccentColor: { value: new THREE.Color(options.accentColor) },
  };

  material.userData.ferroUniforms = uniforms;
  material.onBeforeCompile = (shader: ShaderLike) => {
    Object.assign(shader.uniforms, uniforms);
    shader.vertexShader = patchFerrofluidVertexShader(shader.vertexShader);
    shader.fragmentShader = patchFerrofluidFragmentShader(shader.fragmentShader);
  };
  material.customProgramCacheKey = () => "ferrofluid-text-physical-v1";
  material.needsUpdate = true;
  return material;
}

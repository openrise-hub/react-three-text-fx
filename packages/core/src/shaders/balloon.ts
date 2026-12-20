import * as THREE from "three";

export type BalloonUniforms = {
  uTime: { value: number };
  uInflation: { value: number };
  uCreaseStrength: { value: number };
  uReducedMotion: { value: number };
};

export type BalloonMaterialOptions = {
  color: THREE.ColorRepresentation;
  roughness: number;
  metalness: number;
  inflation: number;
  creaseStrength: number;
};

type ShaderLike = {
  uniforms: Record<string, { value: unknown }>;
  vertexShader: string;
};

export function patchBalloonVertexShader(vertexShader: string): string {
  return vertexShader
    .replace(
      "#include <common>",
      [
        "#include <common>",
        "attribute vec3 aSmoothNormal;",
        "attribute float aSeamFactor;",
        "uniform float uTime;",
        "uniform float uInflation;",
        "uniform float uCreaseStrength;",
        "uniform float uReducedMotion;",
      ].join("\n"),
    )
    .replace(
      "#include <beginnormal_vertex>",
      [
        "#include <beginnormal_vertex>",
        "float balloonMotionMask = 1.0 - clamp(uReducedMotion, 0.0, 1.0);",
        "float balloonPulse = 0.86 + 0.14 * sin(uTime * 1.9 + position.x * 0.03) * balloonMotionMask;",
        "objectNormal = normalize(mix(objectNormal, aSmoothNormal, 0.78));",
      ].join("\n"),
    )
    .replace(
      "#include <begin_vertex>",
      [
        "#include <begin_vertex>",
        "float creaseMod = 1.0 - aSeamFactor * clamp(uCreaseStrength, 0.0, 0.85);",
        "float inflatePush = uInflation * balloonPulse * creaseMod;",
        "transformed += aSmoothNormal * inflatePush;",
      ].join("\n"),
    );
}

export function createBalloonMaterial(options: BalloonMaterialOptions): THREE.MeshPhysicalMaterial {
  const balloonUniforms: BalloonUniforms = {
    uTime: { value: 0 },
    uInflation: { value: options.inflation },
    uCreaseStrength: { value: options.creaseStrength },
    uReducedMotion: { value: 0 },
  };

  const material = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(options.color),
    roughness: options.roughness,
    metalness: options.metalness,
    clearcoat: 1,
    clearcoatRoughness: 0.08,
    envMapIntensity: 2.0,
  });

  material.userData.balloonUniforms = balloonUniforms;

  material.onBeforeCompile = (shader: ShaderLike) => {
    shader.uniforms.uTime = balloonUniforms.uTime;
    shader.uniforms.uInflation = balloonUniforms.uInflation;
    shader.uniforms.uCreaseStrength = balloonUniforms.uCreaseStrength;
    shader.uniforms.uReducedMotion = balloonUniforms.uReducedMotion;
    shader.vertexShader = patchBalloonVertexShader(shader.vertexShader);
  };

  material.customProgramCacheKey = () => "balloon-inflate-physical-v1";
  material.needsUpdate = true;

  return material;
}

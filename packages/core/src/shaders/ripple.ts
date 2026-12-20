import * as THREE from "three";

export type RippleUniforms = {
  uTime: { value: number };
  uAmplitude: { value: number };
  uFrequency: { value: number };
  uExplode: { value: number };
  uReducedMotion: { value: number };
};

export type RippleMaterialOptions = {
  color: THREE.ColorRepresentation;
  specular: THREE.ColorRepresentation;
  shininess: number;
  amplitude: number;
  frequency: number;
  explode: number;
};

type ShaderLike = {
  uniforms: Record<string, { value: unknown }>;
  vertexShader: string;
};

export function patchRippleVertexShader(vertexShader: string): string {
  return vertexShader
    .replace(
      "#include <common>",
      [
        "#include <common>",
        "uniform float uTime;",
        "uniform float uAmplitude;",
        "uniform float uFrequency;",
        "uniform float uExplode;",
        "uniform float uReducedMotion;",
        "attribute vec3 aFaceNormal;",
        "attribute vec3 aCentroid;",
        "attribute float aPhase;",
      ].join("\n"),
    )
    .replace(
      "#include <beginnormal_vertex>",
      [
        "#include <beginnormal_vertex>",
        "float motionMask = 1.0 - clamp(uReducedMotion, 0.0, 1.0);",
        "float wave = sin(aCentroid.x * uFrequency + uTime * 2.4 + aPhase * 6.2831853);",
        "float secondary = cos(aCentroid.y * uFrequency * 0.85 - uTime * 1.9);",
        "float ripple = (0.5 + 0.5 * wave * 0.7 + secondary * 0.15) * motionMask;",
        "float displacement = (ripple * uAmplitude) + (uExplode * (0.4 + aPhase) * uAmplitude * 2.2);",
        "vec3 tiltDelta = aFaceNormal * (wave * 0.14 * motionMask);",
        "objectNormal = normalize(objectNormal + tiltDelta);",
      ].join("\n"),
    )
    .replace(
      "#include <begin_vertex>",
      ["#include <begin_vertex>", "transformed += aFaceNormal * displacement;"].join("\n"),
    );
}

export function createRippleMaterial(options: RippleMaterialOptions): THREE.MeshPhongMaterial {
  const rippleUniforms: RippleUniforms = {
    uTime: { value: 0 },
    uAmplitude: { value: options.amplitude },
    uFrequency: { value: options.frequency },
    uExplode: { value: options.explode },
    uReducedMotion: { value: 0 },
  };

  const material = new THREE.MeshPhongMaterial({
    color: new THREE.Color(options.color),
    specular: new THREE.Color(options.specular),
    shininess: options.shininess,
    flatShading: true,
    side: THREE.DoubleSide,
  });

  material.userData.rippleUniforms = rippleUniforms;

  material.onBeforeCompile = (shader: ShaderLike) => {
    shader.uniforms.uTime = rippleUniforms.uTime;
    shader.uniforms.uAmplitude = rippleUniforms.uAmplitude;
    shader.uniforms.uFrequency = rippleUniforms.uFrequency;
    shader.uniforms.uExplode = rippleUniforms.uExplode;
    shader.uniforms.uReducedMotion = rippleUniforms.uReducedMotion;
    shader.vertexShader = patchRippleVertexShader(shader.vertexShader);
  };

  material.customProgramCacheKey = () => "ripple-text-phong-v1";
  material.needsUpdate = true;

  return material;
}

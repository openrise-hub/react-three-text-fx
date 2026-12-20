import * as THREE from "three";

export type ShockwaveUniforms = {
  uWaveRadius: { value: number };
  uRingWidth: { value: number };
  uStrength: { value: number };
  uReducedMotion: { value: number };
};

export type ShockwaveMaterialOptions = {
  color: THREE.ColorRepresentation;
  specular: THREE.ColorRepresentation;
  shininess: number;
  ringWidth: number;
  strength: number;
};

type ShaderLike = {
  uniforms: Record<string, { value: unknown }>;
  vertexShader: string;
};

export function patchShockwaveVertexShader(vertexShader: string): string {
  return vertexShader
    .replace(
      "#include <common>",
      [
        "#include <common>",
        "uniform float uWaveRadius;",
        "uniform float uRingWidth;",
        "uniform float uStrength;",
        "uniform float uReducedMotion;",
      ].join("\n"),
    )
    .replace(
      "#include <beginnormal_vertex>",
      [
        "#include <beginnormal_vertex>",
        "float swMotionMask = 1.0 - clamp(uReducedMotion, 0.0, 1.0);",
        "float swDist = length(position.xy);",
        "float swDelta = swDist - uWaveRadius;",
        "float swSafeW = max(1.0, uRingWidth);",
        "float swBell = exp(-(swDelta * swDelta) / (swSafeW * swSafeW));",
        "vec2 swDir = swDist > 0.001 ? position.xy / swDist : vec2(0.0, 1.0);",
        "float swSlope = (-2.0 * swDelta / (swSafeW * swSafeW)) * swBell * uStrength * swMotionMask;",
        "objectNormal = normalize(objectNormal + vec3(-swDir.x * swSlope * 1.4, -swDir.y * swSlope * 1.4, 0.0));",
      ].join("\n"),
    )
    .replace(
      "#include <begin_vertex>",
      [
        "#include <begin_vertex>",
        "transformed.z += swBell * uStrength * swMotionMask;",
        "transformed.xy += swDir * swBell * uStrength * 0.25 * swMotionMask;",
      ].join("\n"),
    );
}

export function createShockwaveMaterial(
  options: ShockwaveMaterialOptions,
): THREE.MeshPhongMaterial {
  const shockwaveUniforms: ShockwaveUniforms = {
    uWaveRadius: { value: 0 },
    uRingWidth: { value: options.ringWidth },
    uStrength: { value: options.strength },
    uReducedMotion: { value: 0 },
  };

  const material = new THREE.MeshPhongMaterial({
    color: new THREE.Color(options.color),
    specular: new THREE.Color(options.specular),
    shininess: options.shininess,
    side: THREE.DoubleSide,
  });

  material.userData.shockwaveUniforms = shockwaveUniforms;

  material.onBeforeCompile = (shader: ShaderLike) => {
    shader.uniforms.uWaveRadius = shockwaveUniforms.uWaveRadius;
    shader.uniforms.uRingWidth = shockwaveUniforms.uRingWidth;
    shader.uniforms.uStrength = shockwaveUniforms.uStrength;
    shader.uniforms.uReducedMotion = shockwaveUniforms.uReducedMotion;
    shader.vertexShader = patchShockwaveVertexShader(shader.vertexShader);
  };

  material.customProgramCacheKey = () => "shockwave-ring-phong-v1";
  material.needsUpdate = true;

  return material;
}

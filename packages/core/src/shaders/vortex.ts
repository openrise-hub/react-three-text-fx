import * as THREE from "three";

export type VortexUniforms = {
  uProgress: { value: number };
  uSwirl: { value: number };
  uRadius: { value: number };
  uReducedMotion: { value: number };
};

export type VortexMaterialOptions = {
  color: THREE.ColorRepresentation;
  specular: THREE.ColorRepresentation;
  shininess: number;
  swirl: number;
  radius: number;
};

type ShaderLike = {
  uniforms: Record<string, { value: unknown }>;
  vertexShader: string;
};

export function patchVortexVertexShader(vertexShader: string): string {
  return vertexShader
    .replace(
      "#include <common>",
      [
        "#include <common>",
        "attribute vec3 aCentroid;",
        "attribute float aSeed;",
        "uniform float uProgress;",
        "uniform float uSwirl;",
        "uniform float uRadius;",
        "uniform float uReducedMotion;",
      ].join("\n"),
    )
    .replace(
      "#include <beginnormal_vertex>",
      [
        "#include <beginnormal_vertex>",
        "float vortexMotionMask = 1.0 - clamp(uReducedMotion, 0.0, 1.0);",
        "float vortexP = clamp(uProgress, 0.0, 1.0) * vortexMotionMask;",
        "float vortexAngle = vortexP * (uSwirl + aSeed * 2.5);",
        "float vc = cos(vortexAngle);",
        "float vs = sin(vortexAngle);",
        "mat2 vRot = mat2(vc, -vs, vs, vc);",
        "objectNormal.xz = vRot * objectNormal.xz;",
      ].join("\n"),
    )
    .replace(
      "#include <begin_vertex>",
      [
        "#include <begin_vertex>",
        "vec3 vLocal = transformed - aCentroid;",
        "vLocal.xz = vRot * vLocal.xz;",
        "float baseAngle = atan(aCentroid.y, aCentroid.x + 0.0001);",
        "float swirlRadius = length(aCentroid.xy) * (1.0 - vortexP * 0.45) + vortexP * uRadius * (0.25 + aSeed * 0.75);",
        "float targetAngle = baseAngle + vortexAngle;",
        "vec3 vortexPos = vec3(cos(targetAngle) * swirlRadius, sin(targetAngle) * swirlRadius * 0.62, aCentroid.z + (aSeed - 0.5) * uRadius * 1.1 * vortexP);",
        "transformed = mix(aCentroid, vortexPos, vortexP) + vLocal * (1.0 - vortexP * 0.35);",
      ].join("\n"),
    );
}

export function createVortexMaterial(options: VortexMaterialOptions): THREE.MeshPhongMaterial {
  const vortexUniforms: VortexUniforms = {
    uProgress: { value: 0 },
    uSwirl: { value: options.swirl },
    uRadius: { value: options.radius },
    uReducedMotion: { value: 0 },
  };

  const material = new THREE.MeshPhongMaterial({
    color: new THREE.Color(options.color),
    specular: new THREE.Color(options.specular),
    shininess: options.shininess,
    side: THREE.DoubleSide,
  });

  material.userData.vortexUniforms = vortexUniforms;

  material.onBeforeCompile = (shader: ShaderLike) => {
    shader.uniforms.uProgress = vortexUniforms.uProgress;
    shader.uniforms.uSwirl = vortexUniforms.uSwirl;
    shader.uniforms.uRadius = vortexUniforms.uRadius;
    shader.uniforms.uReducedMotion = vortexUniforms.uReducedMotion;
    shader.vertexShader = patchVortexVertexShader(shader.vertexShader);
  };

  material.customProgramCacheKey = () => "vortex-swirl-phong-v1";
  material.needsUpdate = true;

  return material;
}

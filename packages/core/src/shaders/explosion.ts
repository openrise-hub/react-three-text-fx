import * as THREE from "three";

export type ExplosionMaterialOptions = {
  color: THREE.ColorRepresentation;
  specular: THREE.ColorRepresentation;
  shininess: number;
};

export type ExplosionUniform = {
  value: number;
};

type ShaderLike = {
  uniforms: Record<string, { value: unknown }>;
  vertexShader: string;
};

const VERTEX_FUNCTIONS = `
float easeCubicOut(float t, float b, float c, float d) {
  if (d <= 0.0) {
    return b + c;
  }
  float n = clamp(t / d, 0.0, 1.0) - 1.0;
  return c * (n * n * n + 1.0) + b;
}

vec4 quatFromAxisAngle(vec3 axis, float angle) {
  float halfAngle = angle * 0.5;
  return vec4(axis * sin(halfAngle), cos(halfAngle));
}

vec3 rotateVector(vec4 q, vec3 v) {
  return v + 2.0 * cross(q.xyz, cross(q.xyz, v) + q.w * v);
}
`;

export function patchExplosionVertexShader(vertexShader: string): string {
  return vertexShader
    .replace(
      "#include <common>",
      [
        "#include <common>",
        "uniform float uTime;",
        "attribute vec2 aAnimation;",
        "attribute vec3 aCentroid;",
        "attribute vec3 aEndPosition;",
        "attribute vec4 aAxisAngle;",
        VERTEX_FUNCTIONS,
      ].join("\n"),
    )
    .replace(
      "#include <beginnormal_vertex>",
      [
        "#include <beginnormal_vertex>",
        "float tDelay = aAnimation.x;",
        "float tDuration = max(aAnimation.y, 0.0001);",
        "float tTime = clamp(uTime - tDelay, 0.0, tDuration);",
        "float tProgress = easeCubicOut(tTime, 0.0, 1.0, tDuration);",
        "float tAngle = aAxisAngle.w * tProgress;",
        "vec4 tQuat = quatFromAxisAngle(aAxisAngle.xyz, tAngle);",
        "objectNormal = rotateVector(tQuat, objectNormal);",
      ].join("\n"),
    )
    .replace(
      "#include <begin_vertex>",
      [
        "vec3 localOffset = position - aCentroid;",
        "vec3 rotatedOffset = rotateVector(tQuat, localOffset);",
        "vec3 displacedCentroid = mix(aCentroid, aEndPosition, tProgress);",
        "vec3 transformed = displacedCentroid + rotatedOffset;",
      ].join("\n"),
    );
}

export function createExplosionMaterial(
  options: ExplosionMaterialOptions,
): THREE.MeshPhongMaterial {
  const uTime: ExplosionUniform = { value: 0 };

  const material = new THREE.MeshPhongMaterial({
    color: new THREE.Color(options.color),
    specular: new THREE.Color(options.specular),
    shininess: options.shininess,
    flatShading: true,
    side: THREE.DoubleSide,
    transparent: true,
  });

  material.userData.uTime = uTime;

  material.onBeforeCompile = (shader: ShaderLike) => {
    shader.uniforms.uTime = uTime;
    shader.vertexShader = patchExplosionVertexShader(shader.vertexShader);
  };

  material.customProgramCacheKey = () => "exploding-text-phong-v2";
  material.needsUpdate = true;

  return material;
}

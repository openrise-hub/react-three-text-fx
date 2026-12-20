import * as THREE from "three";

export type BezierMaterialOptions = {
  color: THREE.ColorRepresentation;
  specular: THREE.ColorRepresentation;
  shininess: number;
};

export type BezierUniform = {
  value: number;
};

type ShaderLike = {
  uniforms: Record<string, { value: unknown }>;
  vertexShader: string;
};

const BEZIER_HELPERS = `
float easeCubicInOut(float t, float b, float c, float d) {
  if (d <= 0.0) {
    return b + c;
  }
  float n = clamp(t / d, 0.0, 1.0) * 2.0;
  if (n < 1.0) {
    return c * 0.5 * n * n * n + b;
  }
  n -= 2.0;
  return c * 0.5 * (n * n * n + 2.0) + b;
}

vec3 cubicBezier(vec3 p0, vec3 c0, vec3 c1, vec3 p1, float t) {
  float inv = 1.0 - t;
  return inv * inv * inv * p0 + 3.0 * inv * inv * t * c0 + 3.0 * inv * t * t * c1 + t * t * t * p1;
}

vec4 quatFromAxisAngle(vec3 axis, float angle) {
  float halfAngle = angle * 0.5;
  return vec4(axis * sin(halfAngle), cos(halfAngle));
}

vec3 rotateVector(vec4 q, vec3 v) {
  return v + 2.0 * cross(q.xyz, cross(q.xyz, v) + q.w * v);
}
`;

export function patchBezierVertexShader(vertexShader: string): string {
  return vertexShader
    .replace(
      "#include <common>",
      [
        "#include <common>",
        "uniform float uTime;",
        "attribute vec2 aAnimation;",
        "attribute vec3 aCentroid;",
        "attribute vec3 aControl0;",
        "attribute vec3 aControl1;",
        "attribute vec3 aEndPosition;",
        "attribute vec4 aAxisAngle;",
        BEZIER_HELPERS,
      ].join("\n"),
    )
    .replace(
      "#include <beginnormal_vertex>",
      [
        "#include <beginnormal_vertex>",
        "float tDelay = aAnimation.x;",
        "float tDuration = max(aAnimation.y, 0.0001);",
        "float tTime = clamp(uTime - tDelay, 0.0, tDuration);",
        "float tProgress = easeCubicInOut(tTime, 0.0, 1.0, tDuration);",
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
        "vec3 pathPos = cubicBezier(aCentroid, aControl0, aControl1, aEndPosition, tProgress);",
        "vec3 transformed = pathPos + rotatedOffset;",
      ].join("\n"),
    );
}

export function createBezierMaterial(options: BezierMaterialOptions): THREE.MeshPhongMaterial {
  const uTime: BezierUniform = { value: 0 };

  const material = new THREE.MeshPhongMaterial({
    color: new THREE.Color(options.color),
    specular: new THREE.Color(options.specular),
    shininess: options.shininess,
    flatShading: true,
    side: THREE.DoubleSide,
  });

  material.userData.uTime = uTime;

  material.onBeforeCompile = (shader: ShaderLike) => {
    shader.uniforms.uTime = uTime;
    shader.vertexShader = patchBezierVertexShader(shader.vertexShader);
  };

  material.customProgramCacheKey = () => "bezier-text-phong-v1";
  material.needsUpdate = true;

  return material;
}

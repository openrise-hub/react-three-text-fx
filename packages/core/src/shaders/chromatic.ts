import * as THREE from "three";

export type ChromaticGlassMaterialOptions = {
  color: THREE.ColorRepresentation;
  dispersion: number;
  fresnelPower: number;
};

const VERTEX_SHADER = `
varying vec3 vNormalView;
varying vec3 vViewPos;
varying vec3 vLocalPos;

void main() {
  vLocalPos = position;
  vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
  vNormalView = normalize(normalMatrix * normal);
  vViewPos = -mvPos.xyz;
  gl_Position = projectionMatrix * mvPos;
}
`;

const FRAGMENT_SHADER = `
uniform vec3 uColor;
uniform float uTime;
uniform float uDispersion;
uniform float uFresnelPower;
uniform float uReducedMotion;

varying vec3 vNormalView;
varying vec3 vViewPos;
varying vec3 vLocalPos;

void main() {
  float motionMask = 1.0 - clamp(uReducedMotion, 0.0, 1.0);
  vec3 n = normalize(vNormalView);
  vec3 v = normalize(vViewPos);
  float ndotv = clamp(abs(dot(n, v)), 0.0, 1.0);

  float disp = clamp(uDispersion, 0.0, 1.2);
  float p = max(0.6, uFresnelPower);
  float fresnelR = pow(max(0.0, 1.0 - clamp(ndotv - disp * 0.14, 0.0, 1.0)), p);
  float fresnelG = pow(max(0.0, 1.0 - ndotv), p);
  float fresnelB = pow(max(0.0, 1.0 - clamp(ndotv + disp * 0.14, 0.0, 1.0)), p);

  float shimmer = 0.72 + 0.28 * sin(vLocalPos.x * 0.06 + vLocalPos.y * 0.05 - uTime * 2.2 * motionMask);
  vec3 prism = vec3(fresnelR, fresnelG, fresnelB) * (0.95 + shimmer * 0.55);
  vec3 finalColor = uColor * (0.28 + ndotv * 0.2) + prism * 1.15;
  float alpha = clamp(0.28 + max(max(fresnelR, fresnelG), fresnelB) * 0.82, 0.0, 1.0);
  gl_FragColor = vec4(finalColor, alpha);
}
`;

export function createChromaticGlassMaterial(
  options: ChromaticGlassMaterialOptions,
): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    uniforms: {
      uColor: { value: new THREE.Color(options.color) },
      uTime: { value: 0 },
      uDispersion: { value: options.dispersion },
      uFresnelPower: { value: options.fresnelPower },
      uReducedMotion: { value: 0 },
    },
    vertexShader: VERTEX_SHADER,
    fragmentShader: FRAGMENT_SHADER,
  });
}

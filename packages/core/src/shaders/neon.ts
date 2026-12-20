import * as THREE from "three";

export type NeonHaloMaterialOptions = {
  color: THREE.ColorRepresentation;
  glowIntensity: number;
};

const VERTEX_SHADER = `
varying vec2 vUv;
varying vec3 vNormalView;
varying vec3 vViewPos;

void main() {
  vUv = uv;
  vNormalView = normalize(normalMatrix * normal);
  vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
  vViewPos = -mvPos.xyz;
  gl_Position = projectionMatrix * mvPos;
}
`;

const FRAGMENT_SHADER = `
uniform vec3 uColor;
uniform float uTime;
uniform float uGlowIntensity;
uniform float uFlickerFactor;
uniform float uReducedMotion;

varying vec2 vUv;
varying vec3 vNormalView;
varying vec3 vViewPos;

void main() {
  float motionMask = 1.0 - clamp(uReducedMotion, 0.0, 1.0);
  vec3 normalDir = normalize(vNormalView);
  vec3 viewDir = normalize(vViewPos);
  float coreFalloff = pow(max(0.0, abs(dot(normalDir, viewDir))), 1.75);
  float surge = 0.85 + 0.25 * sin(vUv.x * 12.56637 - uTime * 3.8 * motionMask);
  float intensity = coreFalloff * surge * max(0.0, uGlowIntensity) * uFlickerFactor;
  gl_FragColor = vec4(uColor * (1.1 + intensity * 0.6), clamp(intensity * 0.72, 0.0, 1.0));
}
`;

export function createNeonHaloMaterial(options: NeonHaloMaterialOptions): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: {
      uColor: { value: new THREE.Color(options.color) },
      uTime: { value: 0 },
      uGlowIntensity: { value: options.glowIntensity },
      uFlickerFactor: { value: 1 },
      uReducedMotion: { value: 0 },
    },
    vertexShader: VERTEX_SHADER,
    fragmentShader: FRAGMENT_SHADER,
  });
}

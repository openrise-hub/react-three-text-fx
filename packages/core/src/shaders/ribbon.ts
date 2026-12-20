import * as THREE from "three";

export type RibbonMaterialOptions = {
  texture: THREE.Texture | null;
  scrollSpeed: number;
  waveAmplitude: number;
  phaseOffset: number;
};

const VERTEX_SHADER = `
uniform float uTime;
uniform float uWaveAmplitude;
uniform float uPhaseOffset;
uniform float uReducedMotion;

varying vec2 vUv;
varying float vDepthShade;

void main() {
  vUv = uv;
  float motionMask = 1.0 - clamp(uReducedMotion, 0.0, 1.0);
  float curve = sin(position.x * 0.016 + uPhaseOffset + uTime * 1.35 * motionMask);
  vec3 displaced = position;
  displaced.z += curve * uWaveAmplitude;
  displaced.y += cos(position.x * 0.01 + uPhaseOffset) * uWaveAmplitude * 0.25;
  vDepthShade = clamp(0.55 + curve * 0.45, 0.25, 1.05);
  gl_Position = projectionMatrix * modelViewMatrix * vec4(displaced, 1.0);
}
`;

const FRAGMENT_SHADER = `
uniform sampler2D uTexture;
uniform float uHasTexture;
uniform float uTime;
uniform float uScrollSpeed;
uniform float uReducedMotion;

varying vec2 vUv;
varying float vDepthShade;

void main() {
  float motionMask = 1.0 - clamp(uReducedMotion, 0.0, 1.0);
  vec2 scrolledUv = vec2(vUv.x * 2.5 + uTime * uScrollSpeed * motionMask, vUv.y);
  vec3 col = uHasTexture > 0.5 ? texture2D(uTexture, scrolledUv).rgb : vec3(1.0, 0.85, 0.2);
  gl_FragColor = vec4(col * vDepthShade, 1.0);
}
`;

export function createRibbonWaveMaterial(options: RibbonMaterialOptions): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    side: THREE.DoubleSide,
    uniforms: {
      uTexture: { value: options.texture },
      uHasTexture: { value: options.texture ? 1 : 0 },
      uTime: { value: 0 },
      uScrollSpeed: { value: options.scrollSpeed },
      uWaveAmplitude: { value: options.waveAmplitude },
      uPhaseOffset: { value: options.phaseOffset },
      uReducedMotion: { value: 0 },
    },
    vertexShader: VERTEX_SHADER,
    fragmentShader: FRAGMENT_SHADER,
  });
}

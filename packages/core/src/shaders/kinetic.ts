import * as THREE from "three";

export type KineticMaterialOptions = {
  texture: THREE.Texture | null;
  scrollSpeed: number;
  waveAmplitude: number;
  repeatX: number;
  repeatY: number;
};

const VERTEX_SHADER = `
uniform float uTime;
uniform float uWaveAmplitude;
uniform float uReducedMotion;

varying vec2 vUv;
varying vec3 vNormalDir;
varying float vWave;

void main() {
  vUv = uv;
  float motionMask = 1.0 - clamp(uReducedMotion, 0.0, 1.0);
  float wave = sin(uv.x * 18.84955 + uTime * 2.2) * cos(uv.y * 6.28318 - uTime * 1.4);
  vWave = wave;

  vec3 displaced = position + normal * (wave * uWaveAmplitude * motionMask);
  vNormalDir = normalize(normalMatrix * normal);

  gl_Position = projectionMatrix * modelViewMatrix * vec4(displaced, 1.0);
}
`;

const FRAGMENT_SHADER = `
uniform sampler2D uTexture;
uniform float uHasTexture;
uniform float uTime;
uniform float uScrollSpeed;
uniform vec2 uRepeat;
uniform float uReducedMotion;

varying vec2 vUv;
varying vec3 vNormalDir;
varying float vWave;

void main() {
  float motionMask = 1.0 - clamp(uReducedMotion, 0.0, 1.0);
  vec2 scrolledUv = vec2(
    vUv.x * uRepeat.x + uTime * uScrollSpeed * motionMask,
    vUv.y * uRepeat.y - uTime * uScrollSpeed * 0.12 * motionMask
  );

  vec3 baseColor = uHasTexture > 0.5
    ? texture2D(uTexture, scrolledUv).rgb
    : vec3(0.95, 0.85, 0.25);

  vec3 lightDir = normalize(vec3(0.25, 0.45, 1.0));
  float ndotl = dot(normalize(vNormalDir), lightDir);
  float faceShade = gl_FrontFacing ? 1.0 : 0.45;
  float lighting = mix(0.28, 1.08, clamp(ndotl * 0.5 + 0.5, 0.0, 1.0)) * faceShade;
  float sheen = smoothstep(0.55, 1.0, abs(ndotl)) * 0.14;

  vec3 finalColor = baseColor * lighting + vec3(sheen * 0.85, sheen * 0.9, sheen);
  gl_FragColor = vec4(finalColor, 1.0);
}
`;

export function createKineticMaterial(options: KineticMaterialOptions): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    side: THREE.DoubleSide,
    uniforms: {
      uTexture: { value: options.texture },
      uHasTexture: { value: options.texture ? 1 : 0 },
      uTime: { value: 0 },
      uScrollSpeed: { value: options.scrollSpeed },
      uWaveAmplitude: { value: options.waveAmplitude },
      uRepeat: { value: new THREE.Vector2(options.repeatX, options.repeatY) },
      uReducedMotion: { value: 0 },
    },
    vertexShader: VERTEX_SHADER,
    fragmentShader: FRAGMENT_SHADER,
  });
}

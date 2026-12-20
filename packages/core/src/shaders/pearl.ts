import * as THREE from "three";

export type PearlAuraMaterialOptions = {
  color: THREE.ColorRepresentation;
  iridescence: number;
  waveAmplitude: number;
};

const VERTEX_SHADER = `
uniform float uTime;
uniform float uWaveAmplitude;
uniform float uReducedMotion;

varying vec3 vNormalView;
varying vec3 vViewPos;
varying vec3 vLocalPos;

void main() {
  vLocalPos = position;
  float motionMask = 1.0 - clamp(uReducedMotion, 0.0, 1.0);
  float breath = sin(position.x * 0.03 + uTime * 1.5 * motionMask) * cos(position.y * 0.035 - uTime * 1.1 * motionMask);
  vec3 displaced = position + normal * (breath * uWaveAmplitude * motionMask);
  vec4 mvPos = modelViewMatrix * vec4(displaced, 1.0);
  vNormalView = normalize(normalMatrix * normal);
  vViewPos = -mvPos.xyz;
  gl_Position = projectionMatrix * mvPos;
}
`;

const FRAGMENT_SHADER = `
uniform vec3 uColor;
uniform float uTime;
uniform float uIridescence;
uniform float uReducedMotion;

varying vec3 vNormalView;
varying vec3 vViewPos;
varying vec3 vLocalPos;

vec3 cosinePalette(float t) {
  vec3 a = vec3(0.76, 0.72, 0.80);
  vec3 b = vec3(0.24, 0.28, 0.26);
  vec3 c = vec3(1.0, 1.0, 1.0);
  vec3 d = vec3(0.02, 0.22, 0.44);
  return a + b * cos(6.28318 * (c * t + d));
}

void main() {
  float motionMask = 1.0 - clamp(uReducedMotion, 0.0, 1.0);
  vec3 n = normalize(vNormalView);
  vec3 v = normalize(vViewPos);
  float ndotv = clamp(abs(dot(n, v)), 0.0, 1.0);
  float fresnel = pow(1.0 - ndotv, 2.2);

  float spec = pow(max(0.0, dot(reflect(-normalize(vec3(0.4, 0.65, 1.0)), n), v)), 22.0);
  float band = (1.0 - ndotv) * 0.9 + vLocalPos.x * 0.0025 + uTime * 0.14 * motionMask;
  vec3 pearl = cosinePalette(band);

  vec3 base = mix(uColor, pearl, clamp(uIridescence * (0.35 + fresnel * 0.65), 0.0, 1.0));
  vec3 lit = base * (0.55 + 0.55 * ndotv) + pearl * fresnel * 0.45 + vec3(spec * 0.85);
  gl_FragColor = vec4(lit, 1.0);
}
`;

export function createPearlAuraMaterial(options: PearlAuraMaterialOptions): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
      uColor: { value: new THREE.Color(options.color) },
      uTime: { value: 0 },
      uIridescence: { value: options.iridescence },
      uWaveAmplitude: { value: options.waveAmplitude },
      uReducedMotion: { value: 0 },
    },
    vertexShader: VERTEX_SHADER,
    fragmentShader: FRAGMENT_SHADER,
  });
}

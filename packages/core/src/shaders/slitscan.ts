import * as THREE from "three";

export type SlitScanMaterialOptions = {
  texture: THREE.Texture | null;
  color: THREE.ColorRepresentation;
  slitDelay: number;
  smearStrength: number;
  chromaticSplit: number;
  waveAmplitude: number;
};

const VERTEX_SHADER = `
uniform float uTime;
uniform float uReducedMotion;
uniform float uWaveAmplitude;

varying vec2 vUv;

void main() {
  vUv = uv;
  vec3 pos = position;
  float t = uReducedMotion > 0.5 ? 0.0 : uTime;
  pos.z += sin(uv.y * 6.28318 + t * 1.4) * cos((uv.x - 0.5) * 3.14159) * uWaveAmplitude;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
}
`;

const FRAGMENT_SHADER = `
uniform sampler2D uTexture;
uniform float uHasTexture;
uniform vec3 uColor;
uniform float uTime;
uniform float uReducedMotion;
uniform float uSlitDelay;
uniform float uSmearStrength;
uniform float uChromaticSplit;

varying vec2 vUv;

float scanOffset(float y, float t) {
  float phase = t - (y - 0.5) * uSlitDelay;
  return sin(phase * 1.65) * uSmearStrength + sin(phase * 3.1 + y * 9.0) * uSmearStrength * 0.25;
}

void main() {
  float t = uReducedMotion > 0.5 ? 0.0 : uTime;
  float bandY = floor(vUv.y * 72.0) / 72.0;
  float offsetR = scanOffset(bandY, t + uChromaticSplit * 0.35);
  float offsetG = scanOffset(bandY, t);
  float offsetB = scanOffset(bandY, t - uChromaticSplit * 0.35);

  if (uHasTexture < 0.5) {
    float stripe = 0.5 + 0.5 * sin((vUv.x + offsetG) * 18.0);
    gl_FragColor = vec4(uColor * stripe, 1.0);
    return;
  }

  vec2 uvR = vec2(fract(vUv.x + offsetR), vUv.y);
  vec2 uvG = vec2(fract(vUv.x + offsetG), vUv.y);
  vec2 uvB = vec2(fract(vUv.x + offsetB), vUv.y);

  float r = texture2D(uTexture, uvR).r;
  float g = texture2D(uTexture, uvG).g;
  float b = texture2D(uTexture, uvB).b;
  vec3 color = vec3(r, g, b);
  float scanline = 0.9 + 0.1 * sin(vUv.y * 180.0);
  gl_FragColor = vec4(color * scanline, 1.0);
}
`;

export function createSlitScanMaterial(options: SlitScanMaterialOptions): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    vertexShader: VERTEX_SHADER,
    fragmentShader: FRAGMENT_SHADER,
    uniforms: {
      uTexture: { value: options.texture },
      uHasTexture: { value: options.texture ? 1 : 0 },
      uColor: { value: new THREE.Color(options.color) },
      uTime: { value: 0 },
      uReducedMotion: { value: 0 },
      uSlitDelay: { value: Number.isFinite(options.slitDelay) ? options.slitDelay : 1.6 },
      uSmearStrength: {
        value: Number.isFinite(options.smearStrength) ? options.smearStrength : 0.18,
      },
      uChromaticSplit: {
        value: Number.isFinite(options.chromaticSplit) ? options.chromaticSplit : 0.28,
      },
      uWaveAmplitude: {
        value: Number.isFinite(options.waveAmplitude) ? options.waveAmplitude : 14,
      },
    },
    side: THREE.DoubleSide,
  });
}

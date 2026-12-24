import * as THREE from "three";

export type CausticTextMaterialOptions = {
  color: THREE.ColorRepresentation;
  causticColor: THREE.ColorRepresentation;
  causticScale: number;
  waveAmplitude: number;
};

export type CausticFloorMaterialOptions = {
  causticColor: THREE.ColorRepresentation;
  causticScale: number;
  floorOpacity: number;
};

const CAUSTIC_FN = `
float causticField(vec2 p, float t) {
  vec2 uv = p;
  float accum = 0.0;
  for (int i = 0; i < 3; i++) {
    float fi = float(i);
    float phase = t * (0.65 + fi * 0.18);
    vec2 nextUv = vec2(
      uv.x + sin(uv.y * 1.7 + phase) * 0.65,
      uv.y + cos(uv.x * 1.5 - phase * 0.9) * 0.65
    );
    float denom = abs(sin(nextUv.x) + cos(nextUv.y)) + 0.18;
    accum += min(1.5, 0.22 / denom);
    uv = nextUv * 1.25;
  }
  return clamp(accum / 2.2, 0.0, 1.0);
}
`;

const TEXT_VERT = `
uniform float uTime;
uniform float uReducedMotion;
uniform float uWaveAmplitude;

varying vec3 vLocalPos;
varying vec3 vNormalView;
varying vec3 vViewDir;

void main() {
  float t = uReducedMotion > 0.5 ? 0.0 : uTime;
  vec3 pos = position;
  float ripple = sin(pos.x * 0.035 + t * 1.8) * cos(pos.y * 0.045 - t * 1.2);
  pos.z += ripple * uWaveAmplitude;

  vLocalPos = pos;
  vec4 mvPos = modelViewMatrix * vec4(pos, 1.0);
  vNormalView = normalize(normalMatrix * normal);
  vViewDir = normalize(-mvPos.xyz);
  gl_Position = projectionMatrix * mvPos;
}
`;

const TEXT_FRAG = `
uniform float uTime;
uniform float uReducedMotion;
uniform vec3 uColor;
uniform vec3 uCausticColor;
uniform float uCausticScale;

varying vec3 vLocalPos;
varying vec3 vNormalView;
varying vec3 vViewDir;

${CAUSTIC_FN}

void main() {
  float t = uReducedMotion > 0.5 ? 0.0 : uTime;
  float scale = max(0.01, uCausticScale);
  float c = causticField(vLocalPos.xy * scale + vec2(vLocalPos.z * 0.02, 0.0), t);
  float web = smoothstep(0.45, 0.95, c);

  vec3 n = normalize(vNormalView);
  vec3 v = normalize(vViewDir);
  float ndv = max(dot(n, v), 0.0);
  float fresnel = pow(1.0 - ndv, 2.4);
  float diffuse = 0.45 + 0.55 * max(dot(n, normalize(vec3(0.3, 0.8, 0.6))), 0.0);

  vec3 base = uColor * diffuse;
  vec3 color = base + uCausticColor * (web * 0.95 + fresnel * 0.55);
  gl_FragColor = vec4(color, 1.0);
}
`;

const FLOOR_VERT = `
varying vec2 vUv;
varying vec3 vLocalPos;

void main() {
  vUv = uv;
  vLocalPos = position;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`;

const FLOOR_FRAG = `
uniform float uTime;
uniform float uReducedMotion;
uniform vec3 uCausticColor;
uniform float uCausticScale;
uniform float uFloorOpacity;

varying vec2 vUv;
varying vec3 vLocalPos;

${CAUSTIC_FN}

void main() {
  float t = uReducedMotion > 0.5 ? 0.0 : uTime;
  float scale = max(0.01, uCausticScale * 0.85);
  float c = causticField(vLocalPos.xy * scale, t * 1.1);
  float web = smoothstep(0.42, 0.94, c);
  float edgeFade = 1.0 - smoothstep(0.28, 0.5, length(vUv - vec2(0.5)));
  float alpha = web * edgeFade * clamp(uFloorOpacity, 0.0, 1.0);
  gl_FragColor = vec4(uCausticColor * (0.65 + 0.75 * web), alpha);
}
`;

export function createCausticTextMaterial(
  options: CausticTextMaterialOptions,
): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    vertexShader: TEXT_VERT,
    fragmentShader: TEXT_FRAG,
    uniforms: {
      uTime: { value: 0 },
      uReducedMotion: { value: 0 },
      uColor: { value: new THREE.Color(options.color) },
      uCausticColor: { value: new THREE.Color(options.causticColor) },
      uCausticScale: {
        value: Number.isFinite(options.causticScale) ? options.causticScale : 0.045,
      },
      uWaveAmplitude: {
        value: Number.isFinite(options.waveAmplitude) ? options.waveAmplitude : 2.5,
      },
    },
    side: THREE.DoubleSide,
  });
}

export function createCausticFloorMaterial(
  options: CausticFloorMaterialOptions,
): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    vertexShader: FLOOR_VERT,
    fragmentShader: FLOOR_FRAG,
    uniforms: {
      uTime: { value: 0 },
      uReducedMotion: { value: 0 },
      uCausticColor: { value: new THREE.Color(options.causticColor) },
      uCausticScale: {
        value: Number.isFinite(options.causticScale) ? options.causticScale : 0.045,
      },
      uFloorOpacity: {
        value: Number.isFinite(options.floorOpacity) ? options.floorOpacity : 0.72,
      },
    },
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
  });
}

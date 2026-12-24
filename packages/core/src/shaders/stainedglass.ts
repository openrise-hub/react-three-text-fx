import * as THREE from "three";

export type StainedGlassMaterialOptions = {
  color: THREE.ColorRepresentation;
  accentColor: THREE.ColorRepresentation;
  leadColor: THREE.ColorRepresentation;
  cellScale: number;
  leadWidth: number;
  glowIntensity: number;
};

const VERTEX_SHADER = `
varying vec3 vWorldPos;
varying vec3 vLocalPos;
varying vec3 vNormalView;
varying vec3 vViewDir;

void main() {
  vLocalPos = position;
  vec4 worldPos = modelMatrix * vec4(position, 1.0);
  vWorldPos = worldPos.xyz;
  vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
  vNormalView = normalize(normalMatrix * normal);
  vViewDir = normalize(-mvPos.xyz);
  gl_Position = projectionMatrix * mvPos;
}
`;

const FRAGMENT_SHADER = `
uniform float uTime;
uniform float uReducedMotion;
uniform vec3 uColor;
uniform vec3 uAccentColor;
uniform vec3 uLeadColor;
uniform float uCellScale;
uniform float uLeadWidth;
uniform float uGlowIntensity;

varying vec3 vWorldPos;
varying vec3 vLocalPos;
varying vec3 vNormalView;
varying vec3 vViewDir;

vec2 hash22(vec2 p) {
  p = vec2(dot(p, vec2(127.1, 311.7)), dot(p, vec2(269.5, 183.3)));
  return fract(sin(p) * 43758.5453123);
}

vec3 voronoi(vec2 x) {
  vec2 n = floor(x);
  vec2 f = fract(x);

  float f1 = 8.0;
  float f2 = 8.0;
  float cellId = 0.0;

  for (int j = -1; j <= 1; j++) {
    for (int i = -1; i <= 1; i++) {
      vec2 g = vec2(float(i), float(j));
      vec2 o = hash22(n + g);
      vec2 r = g + o - f;
      float d = dot(r, r);
      if (d < f1) {
        f2 = f1;
        f1 = d;
        cellId = fract(sin(dot(n + g, vec2(41.7, 289.1))) * 43758.5453);
      } else if (d < f2) {
        f2 = d;
      }
    }
  }

  return vec3(sqrt(f1), sqrt(f2), cellId);
}

void main() {
  float t = uReducedMotion > 0.5 ? 0.0 : uTime;
  vec2 uv = vLocalPos.xy * max(0.02, uCellScale);
  vec3 vData = voronoi(uv);
  float edgeDist = vData.y - vData.x;
  float cellId = vData.z;

  float glassMask = smoothstep(max(0.01, uLeadWidth * 0.6), max(0.02, uLeadWidth * 1.45), edgeDist);
  float phase = cellId * 6.28318 + t * 0.9;
  float tintMix = clamp(0.5 + 0.5 * sin(phase + vLocalPos.x * 0.015), 0.0, 1.0);
  vec3 jewel = mix(uColor, uAccentColor, tintMix);
  float ripple = 0.72 + 0.28 * sin(cellId * 18.0 + t * 1.6);

  vec3 n = normalize(vNormalView);
  vec3 v = normalize(vViewDir);
  float ndv = max(dot(n, v), 0.0);
  float fresnel = pow(1.0 - ndv, 2.2);
  float diffuse = 0.5 + 0.5 * max(dot(n, normalize(vec3(0.4, 0.7, 0.8))), 0.0);

  vec3 glassColor = jewel * (diffuse * ripple + fresnel * uGlowIntensity * 0.85);
  vec3 leadColor = uLeadColor * (0.45 + 0.55 * diffuse);
  vec3 color = mix(leadColor, glassColor, glassMask);

  gl_FragColor = vec4(color, 1.0);
}
`;

export function createStainedGlassMaterial(
  options: StainedGlassMaterialOptions,
): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    vertexShader: VERTEX_SHADER,
    fragmentShader: FRAGMENT_SHADER,
    uniforms: {
      uTime: { value: 0 },
      uReducedMotion: { value: 0 },
      uColor: { value: new THREE.Color(options.color) },
      uAccentColor: { value: new THREE.Color(options.accentColor) },
      uLeadColor: { value: new THREE.Color(options.leadColor) },
      uCellScale: { value: Number.isFinite(options.cellScale) ? options.cellScale : 0.09 },
      uLeadWidth: { value: Number.isFinite(options.leadWidth) ? options.leadWidth : 0.08 },
      uGlowIntensity: {
        value: Number.isFinite(options.glowIntensity) ? options.glowIntensity : 1.15,
      },
    },
    side: THREE.DoubleSide,
  });
}

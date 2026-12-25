import * as THREE from "three";

export type EmberTextMaterialOptions = {
  color: THREE.ColorRepresentation;
  emberColor: THREE.ColorRepresentation;
  charColor: THREE.ColorRepresentation;
  burnWidth: number;
  minY: number;
  maxY: number;
};

export type EmberSparkMaterialOptions = {
  emberColor: THREE.ColorRepresentation;
  sparkSize: number;
};

const TEXT_VERT = `
varying vec3 vLocalPos;
varying vec3 vNormalView;

void main() {
  vLocalPos = position;
  vNormalView = normalize(normalMatrix * normal);
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`;

const TEXT_FRAG = `
uniform float uBurnProgress;
uniform float uTime;
uniform float uBurnWidth;
uniform float uMinY;
uniform float uMaxY;
uniform vec3 uColor;
uniform vec3 uEmberColor;
uniform vec3 uCharColor;

varying vec3 vLocalPos;
varying vec3 vNormalView;

float emberNoise(vec2 p) {
  float a = sin(p.x * 0.14 + uTime * 1.4) * cos(p.y * 0.16 - uTime * 0.9);
  float b = sin((p.x + p.y) * 0.27 - uTime * 1.8);
  return 0.5 + 0.35 * a + 0.15 * b;
}

void main() {
  float span = max(1.0, uMaxY - uMinY);
  float h = (vLocalPos.y - uMinY) / span;
  float n = emberNoise(vLocalPos.xy + vec2(vLocalPos.z * 0.5, 0.0));
  float front = h + (n - 0.5) * 0.22 - (uBurnProgress * 1.35 - 0.18);

  if (front < 0.0) {
    discard;
  }

  float width = max(0.03, uBurnWidth);
  float charMask = 1.0 - smoothstep(width * 0.85, width * 2.1, front);
  float glowMask = 1.0 - smoothstep(0.0, width, front);

  vec3 norm = normalize(vNormalView);
  float diff = 0.48 + 0.52 * max(dot(norm, normalize(vec3(0.35, 0.65, 0.8))), 0.0);
  vec3 lit = mix(uColor * diff, uCharColor * (0.35 + 0.65 * diff), charMask);
  vec3 color = lit + uEmberColor * (glowMask * 1.9);

  gl_FragColor = vec4(color, 1.0);
}
`;

const SPARK_VERT = `
attribute float aAlpha;
uniform float uSparkSize;
varying float vAlpha;

void main() {
  vAlpha = aAlpha;
  vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
  float dist = max(60.0, -mvPos.z);
  gl_PointSize = clamp(uSparkSize * (360.0 / dist), 1.0, 24.0);
  gl_Position = projectionMatrix * mvPos;
}
`;

const SPARK_FRAG = `
uniform vec3 uEmberColor;
varying float vAlpha;

void main() {
  vec2 c = gl_PointCoord - vec2(0.5);
  float r = length(c);
  if (r > 0.5 || vAlpha <= 0.01) {
    discard;
  }
  float glow = pow(max(0.0, 1.0 - r * 2.0), 1.8);
  gl_FragColor = vec4(uEmberColor * 1.5, glow * vAlpha);
}
`;

export function createEmberTextMaterial(options: EmberTextMaterialOptions): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    vertexShader: TEXT_VERT,
    fragmentShader: TEXT_FRAG,
    uniforms: {
      uBurnProgress: { value: 0.28 },
      uTime: { value: 0 },
      uBurnWidth: {
        value: Number.isFinite(options.burnWidth) ? options.burnWidth : 0.16,
      },
      uMinY: { value: options.minY },
      uMaxY: { value: Math.max(options.minY + 1, options.maxY) },
      uColor: { value: new THREE.Color(options.color) },
      uEmberColor: { value: new THREE.Color(options.emberColor) },
      uCharColor: { value: new THREE.Color(options.charColor) },
    },
    side: THREE.DoubleSide,
  });
}

export function createEmberSparkMaterial(options: EmberSparkMaterialOptions): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    vertexShader: SPARK_VERT,
    fragmentShader: SPARK_FRAG,
    uniforms: {
      uEmberColor: { value: new THREE.Color(options.emberColor) },
      uSparkSize: {
        value: Number.isFinite(options.sparkSize) ? options.sparkSize : 5.5,
      },
    },
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
}

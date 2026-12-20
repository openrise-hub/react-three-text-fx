import * as THREE from "three";

export type TopoContourMaterialOptions = {
  color: THREE.ColorRepresentation;
  lineColor: THREE.ColorRepresentation;
  contourScale: number;
  elevation: number;
};

const VERTEX_SHADER = `
uniform float uTime;
uniform float uContourScale;
uniform float uElevation;
uniform float uReducedMotion;

varying float vElevation;
varying vec3 vNormalView;

void main() {
  float motionMask = 1.0 - clamp(uReducedMotion, 0.0, 1.0);
  float phase = uTime * 1.15 * motionMask;
  float h1 = sin(position.x * 0.032 + phase) * cos(position.y * 0.042 - phase * 0.7);
  float h2 = sin((position.x + position.y) * 0.055 - phase * 0.85) * 0.5;
  float relief = (h1 + h2) * 0.66;
  vElevation = relief * uContourScale * 22.0 + position.z * uContourScale;

  vec3 displaced = position + vec3(0.0, 0.0, relief * uElevation * motionMask);
  vNormalView = normalize(normalMatrix * normal);
  gl_Position = projectionMatrix * modelViewMatrix * vec4(displaced, 1.0);
}
`;

const FRAGMENT_SHADER = `
uniform vec3 uColor;
uniform vec3 uLineColor;

varying float vElevation;
varying vec3 vNormalView;

void main() {
  float width = max(fwidth(vElevation), 0.001);
  float distToLine = abs(fract(vElevation - 0.5) - 0.5);
  float isoLine = 1.0 - smoothstep(0.0, width * 1.65, distToLine);
  float majorLine = 1.0 - smoothstep(0.0, width * 2.1, abs(fract(vElevation * 0.25 - 0.5) - 0.5));

  float shade = clamp(dot(normalize(vNormalView), normalize(vec3(0.3, 0.5, 1.0))) * 0.5 + 0.55, 0.22, 1.0);
  vec3 base = uColor * shade;
  vec3 col = mix(base, uLineColor * 1.15, clamp(isoLine * 0.82 + majorLine * 0.45, 0.0, 1.0));
  gl_FragColor = vec4(col, 1.0);
}
`;

export function createTopoContourMaterial(
  options: TopoContourMaterialOptions,
): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    side: THREE.DoubleSide,
    uniforms: {
      uTime: { value: 0 },
      uColor: { value: new THREE.Color(options.color) },
      uLineColor: { value: new THREE.Color(options.lineColor) },
      uContourScale: { value: options.contourScale },
      uElevation: { value: options.elevation },
      uReducedMotion: { value: 0 },
    },
    vertexShader: VERTEX_SHADER,
    fragmentShader: FRAGMENT_SHADER,
  });
}

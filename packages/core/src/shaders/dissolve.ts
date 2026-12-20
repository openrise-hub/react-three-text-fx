import * as THREE from "three";

export type PixelDissolveMaterialOptions = {
  color: THREE.ColorRepresentation;
  emberColor: THREE.ColorRepresentation;
  pixelSize: number;
};

const VERTEX_SHADER = `
uniform float uDissolve;
uniform float uReducedMotion;

varying vec2 vLocalXY;
varying vec3 vNormalView;

void main() {
  vLocalXY = position.xy;
  vNormalView = normalize(normalMatrix * normal);
  float motionMask = 1.0 - clamp(uReducedMotion, 0.0, 1.0);
  vec3 displaced = position + normal * (uDissolve * 6.0 * motionMask);
  gl_Position = projectionMatrix * modelViewMatrix * vec4(displaced, 1.0);
}
`;

const FRAGMENT_SHADER = `
uniform vec3 uColor;
uniform vec3 uEmberColor;
uniform float uDissolve;
uniform float uPixelSize;
uniform float uReducedMotion;

varying vec2 vLocalXY;
varying vec3 vNormalView;

float bayer4(vec2 p) {
  vec2 cell = mod(floor(p), 4.0);
  float b2a = mod(cell.x, 2.0) * 2.0 + mod(cell.y, 2.0);
  float b2b = floor(cell.x * 0.5) * 2.0 + floor(cell.y * 0.5);
  float index = mod(b2a, 4.0) * 4.0 + mod(b2b + mod(cell.x, 2.0) * 2.0, 4.0);
  return index / 16.0;
}

void main() {
  float dissolve = uReducedMotion > 0.5 ? 0.0 : clamp(uDissolve, 0.0, 1.0);
  float px = max(1.0, uPixelSize);
  float threshold = bayer4(vLocalXY / px);
  if (dissolve > threshold) {
    discard;
  }

  float edge = 1.0 - smoothstep(0.0, 0.14, threshold - dissolve);
  float shade = clamp(dot(normalize(vNormalView), normalize(vec3(0.35, 0.55, 1.0))) * 0.5 + 0.55, 0.25, 1.0);
  vec3 col = mix(uColor * shade, uEmberColor * 1.45, edge * step(0.01, dissolve));
  gl_FragColor = vec4(col, 1.0);
}
`;

export function createPixelDissolveMaterial(
  options: PixelDissolveMaterialOptions,
): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    side: THREE.DoubleSide,
    uniforms: {
      uColor: { value: new THREE.Color(options.color) },
      uEmberColor: { value: new THREE.Color(options.emberColor) },
      uDissolve: { value: 0 },
      uPixelSize: { value: options.pixelSize },
      uReducedMotion: { value: 0 },
    },
    vertexShader: VERTEX_SHADER,
    fragmentShader: FRAGMENT_SHADER,
  });
}

import * as THREE from "three";

export type BlueprintFillOptions = {
  color: THREE.ColorRepresentation;
  lineColor: THREE.ColorRepresentation;
  minX: number;
  maxX: number;
};

const VERTEX_SHADER = `
varying float vLocalX;

void main() {
  vLocalX = position.x;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`;

const FRAGMENT_SHADER = `
uniform vec3 uColor;
uniform vec3 uLineColor;
uniform float uReveal;
uniform float uMinX;
uniform float uMaxX;
uniform float uReducedMotion;

varying float vLocalX;

void main() {
  float span = max(0.001, uMaxX - uMinX);
  float scanX = mix(uMinX - 4.0, uMaxX + 4.0, clamp(uReveal, 0.0, 1.0));
  if (uReducedMotion < 0.5 && uReveal < 0.999 && vLocalX > scanX) {
    discard;
  }

  float edgeDist = abs(vLocalX - scanX);
  float frontier = (uReducedMotion < 0.5 && uReveal < 0.999)
    ? smoothstep(span * 0.06, 0.0, edgeDist)
    : 0.0;
  vec3 finalColor = mix(uColor, uLineColor * 1.4, frontier);
  gl_FragColor = vec4(finalColor, clamp(0.28 + frontier * 0.72, 0.0, 1.0));
}
`;

export function createBlueprintFillMaterial(options: BlueprintFillOptions): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    uniforms: {
      uColor: { value: new THREE.Color(options.color) },
      uLineColor: { value: new THREE.Color(options.lineColor) },
      uReveal: { value: 1 },
      uMinX: { value: options.minX },
      uMaxX: { value: options.maxX },
      uReducedMotion: { value: 0 },
    },
    vertexShader: VERTEX_SHADER,
    fragmentShader: FRAGMENT_SHADER,
  });
}

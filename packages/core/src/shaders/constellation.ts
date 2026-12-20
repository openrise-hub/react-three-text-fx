import * as THREE from "three";

export type ConstellationPointMaterialOptions = {
  nodeColor: THREE.ColorRepresentation;
  pointSize: number;
};

export type ConstellationLineMaterialOptions = {
  color: THREE.ColorRepresentation;
  opacity: number;
};

const POINT_VERTEX_SHADER = `
uniform float uPointSize;
uniform float uPixelRatio;

void main() {
  vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
  gl_PointSize = clamp(uPointSize * uPixelRatio * (380.0 / max(40.0, -mvPosition.z)), 2.0, 26.0);
  gl_Position = projectionMatrix * mvPosition;
}
`;

const POINT_FRAGMENT_SHADER = `
uniform vec3 uColor;

void main() {
  vec2 centered = gl_PointCoord - 0.5;
  float dist = length(centered);
  if (dist > 0.5) {
    discard;
  }
  float glow = smoothstep(0.5, 0.04, dist);
  gl_FragColor = vec4(uColor * (0.9 + glow * 0.6), glow);
}
`;

export function createConstellationPointMaterial(
  options: ConstellationPointMaterialOptions,
): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: {
      uColor: { value: new THREE.Color(options.nodeColor) },
      uPointSize: { value: options.pointSize },
      uPixelRatio: { value: 1 },
    },
    vertexShader: POINT_VERTEX_SHADER,
    fragmentShader: POINT_FRAGMENT_SHADER,
  });
}

export function createConstellationLineMaterial(
  options: ConstellationLineMaterialOptions,
): THREE.LineBasicMaterial {
  return new THREE.LineBasicMaterial({
    color: new THREE.Color(options.color),
    transparent: true,
    opacity: options.opacity,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
}

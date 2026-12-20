import * as THREE from "three";

export type LaserTrailMaterialOptions = {
  color: THREE.ColorRepresentation;
  hotColor: THREE.ColorRepresentation;
};

const VERTEX_SHADER = `
attribute float aProgress;
varying float vProgress;

void main() {
  vProgress = aProgress;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`;

const FRAGMENT_SHADER = `
uniform vec3 uColor;
uniform vec3 uHotColor;
uniform float uHeadProgress;
uniform float uReducedMotion;

varying float vProgress;

void main() {
  if (uReducedMotion < 0.5 && vProgress > uHeadProgress) {
    discard;
  }

  float distBehind = max(0.0, uHeadProgress - vProgress);
  float molten = uReducedMotion < 0.5 ? exp(-distBehind * 24.0) : 0.0;
  vec3 col = mix(uColor, uHotColor * 1.4, molten);
  float alpha = uReducedMotion < 0.5 ? clamp(0.65 + molten * 0.35, 0.0, 1.0) : 1.0;
  gl_FragColor = vec4(col, alpha);
}
`;

export function createLaserTrailMaterial(options: LaserTrailMaterialOptions): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: {
      uColor: { value: new THREE.Color(options.color) },
      uHotColor: { value: new THREE.Color(options.hotColor) },
      uHeadProgress: { value: 1 },
      uReducedMotion: { value: 0 },
    },
    vertexShader: VERTEX_SHADER,
    fragmentShader: FRAGMENT_SHADER,
  });
}

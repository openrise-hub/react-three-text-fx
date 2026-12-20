import * as THREE from "three";

export type ParticleMorphMaterialOptions = {
  color: THREE.ColorRepresentation;
  pointSize: number;
  repelRadius: number;
  repelStrength: number;
};

const VERTEX_SHADER = `
uniform float uTime;
uniform float uMorph;
uniform vec3 uPointer;
uniform float uHoverStrength;
uniform float uRepelRadius;
uniform float uRepelStrength;
uniform float uPointSize;
uniform float uReducedMotion;

attribute vec3 aTarget;
attribute float aSeed;

varying float vGlow;

void main() {
  float motionMask = 1.0 - clamp(uReducedMotion, 0.0, 1.0);
  float eased = smoothstep(0.0, 1.0, clamp(uMorph, 0.0, 1.0));
  vec3 pos = mix(position, aTarget, eased);

  float driftX = sin(uTime * 1.4 + aSeed * 18.0) * 1.8 * motionMask;
  float driftY = cos(uTime * 1.2 + aSeed * 24.0) * 1.8 * motionMask;
  pos.x += driftX;
  pos.y += driftY;

  vec3 toParticle = pos - uPointer;
  float dist = length(toParticle);
  float radius = max(uRepelRadius, 1.0);
  float influence = (1.0 - smoothstep(0.0, radius, dist)) * uHoverStrength * motionMask;
  vec3 dir = dist > 0.001 ? toParticle / dist : vec3(0.0, 1.0, 0.0);
  pos += dir * influence * uRepelStrength;

  vGlow = 0.65 + 0.35 * influence;

  vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
  float perspectiveScale = 360.0 / max(1.0, -mvPosition.z);
  gl_PointSize = clamp(uPointSize * perspectiveScale, 1.5, 24.0);
  gl_Position = projectionMatrix * mvPosition;
}
`;

const FRAGMENT_SHADER = `
uniform vec3 uColor;
varying float vGlow;

void main() {
  vec2 centered = gl_PointCoord - vec2(0.5);
  float d = length(centered);
  if (d > 0.5) {
    discard;
  }
  float alpha = smoothstep(0.5, 0.08, d);
  gl_FragColor = vec4(uColor * (0.9 + 0.25 * vGlow), alpha);
}
`;

export function createParticleMorphMaterial(
  options: ParticleMorphMaterialOptions,
): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: {
      uTime: { value: 0 },
      uMorph: { value: 0 },
      uPointer: { value: new THREE.Vector3(0, 0, 0) },
      uHoverStrength: { value: 0 },
      uRepelRadius: { value: options.repelRadius },
      uRepelStrength: { value: options.repelStrength },
      uPointSize: { value: options.pointSize },
      uColor: { value: new THREE.Color(options.color) },
      uReducedMotion: { value: 0 },
    },
    vertexShader: VERTEX_SHADER,
    fragmentShader: FRAGMENT_SHADER,
  });
}

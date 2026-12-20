import * as THREE from "three";

export type StrokeMaterialOptions = {
  color: THREE.ColorRepresentation;
  pulseColor: THREE.ColorRepresentation;
  waveAmplitude: number;
  pulseWidth: number;
};

const VERTEX_SHADER = `
uniform float uTime;
uniform float uWaveAmplitude;
uniform float uReducedMotion;

attribute float aLineProgress;

varying float vProgress;

void main() {
  vProgress = aLineProgress;
  float motionMask = 1.0 - clamp(uReducedMotion, 0.0, 1.0);
  vec3 pos = position;
  pos.z += sin(pos.x * 0.05 + uTime * 2.6 + aLineProgress * 6.2831853) * uWaveAmplitude * motionMask;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
}
`;

const FRAGMENT_SHADER = `
uniform vec3 uColor;
uniform vec3 uPulseColor;
uniform float uTime;
uniform float uDrawProgress;
uniform float uPulseWidth;
uniform float uReducedMotion;

varying float vProgress;

void main() {
  if (uReducedMotion < 0.5 && vProgress > uDrawProgress) {
    discard;
  }

  float pulseCenter = fract(uTime * 0.45);
  float distToPulse = abs(vProgress - pulseCenter);
  float wrapDist = min(distToPulse, 1.0 - distToPulse);
  float width = max(uPulseWidth, 0.01);
  float pulse = (1.0 - smoothstep(0.0, width, wrapDist)) * (1.0 - clamp(uReducedMotion, 0.0, 1.0));

  vec3 finalColor = mix(uColor, uPulseColor, pulse);
  gl_FragColor = vec4(finalColor, 0.96);
}
`;

export function createStrokeShaderMaterial(options: StrokeMaterialOptions): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    transparent: true,
    uniforms: {
      uTime: { value: 0 },
      uDrawProgress: { value: 1 },
      uWaveAmplitude: { value: options.waveAmplitude },
      uPulseWidth: { value: options.pulseWidth },
      uColor: { value: new THREE.Color(options.color) },
      uPulseColor: { value: new THREE.Color(options.pulseColor) },
      uReducedMotion: { value: 0 },
    },
    vertexShader: VERTEX_SHADER,
    fragmentShader: FRAGMENT_SHADER,
  });
}

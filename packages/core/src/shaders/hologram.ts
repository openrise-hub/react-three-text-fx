import * as THREE from "three";

export type HologramBodyMaterialOptions = {
  color: THREE.ColorRepresentation;
  scanlineDensity: number;
  fresnelPower: number;
  flicker: number;
  minY: number;
  maxY: number;
};

export type HologramWireMaterialOptions = {
  wireColor: THREE.ColorRepresentation;
  flicker: number;
  minY: number;
  maxY: number;
};

const BODY_VERTEX_SHADER = `
varying vec3 vNormalView;
varying vec3 vViewPos;
varying float vLocalY;

void main() {
  vLocalY = position.y;
  vNormalView = normalize(normalMatrix * normal);
  vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
  vViewPos = -mvPos.xyz;
  gl_Position = projectionMatrix * mvPos;
}
`;

const BODY_FRAGMENT_SHADER = `
uniform vec3 uColor;
uniform float uTime;
uniform float uScanlineDensity;
uniform float uFresnelPower;
uniform float uFlicker;
uniform float uReveal;
uniform float uMinY;
uniform float uMaxY;
uniform float uReducedMotion;

varying vec3 vNormalView;
varying vec3 vViewPos;
varying float vLocalY;

void main() {
  float span = max(0.001, uMaxY - uMinY);
  float scanY = mix(uMinY - 4.0, uMaxY + 4.0, clamp(uReveal, 0.0, 1.0));
  if (uReveal < 0.999 && vLocalY > scanY) {
    discard;
  }

  float motionMask = 1.0 - clamp(uReducedMotion, 0.0, 1.0);
  vec3 normalDir = normalize(vNormalView);
  vec3 viewDir = normalize(vViewPos);
  float ndotv = abs(dot(normalDir, viewDir));
  float fresnel = pow(max(0.0, 1.0 - ndotv), max(0.4, uFresnelPower));

  float scanWave = sin((vLocalY * max(0.05, uScanlineDensity) * 3.14159) - uTime * 5.0 * motionMask);
  float scanlines = mix(0.62, 1.0, 0.5 + 0.5 * scanWave);
  float flickerPulse = 1.0 - (0.5 + 0.5 * sin(uTime * 29.0 * motionMask)) * clamp(uFlicker, 0.0, 0.8) * 0.45 * motionMask;

  float edgeDist = abs(vLocalY - scanY);
  float laserBand = (uReveal < 0.999) ? smoothstep(span * 0.12, 0.0, edgeDist) : 0.0;

  float alpha = clamp((0.2 + fresnel * 0.85) * scanlines * flickerPulse + laserBand * 0.95, 0.0, 1.0);
  vec3 finalColor = uColor * (0.85 + fresnel * 0.95) + vec3(0.85, 0.98, 1.0) * laserBand;

  gl_FragColor = vec4(finalColor, alpha);
}
`;

const WIRE_VERTEX_SHADER = `
varying float vLocalY;

void main() {
  vLocalY = position.y;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`;

const WIRE_FRAGMENT_SHADER = `
uniform vec3 uWireColor;
uniform float uTime;
uniform float uFlicker;
uniform float uReveal;
uniform float uMinY;
uniform float uMaxY;
uniform float uReducedMotion;

varying float vLocalY;

void main() {
  float span = max(0.001, uMaxY - uMinY);
  float scanY = mix(uMinY - 4.0, uMaxY + 4.0, clamp(uReveal, 0.0, 1.0));
  if (uReveal < 0.999 && vLocalY > scanY) {
    discard;
  }

  float motionMask = 1.0 - clamp(uReducedMotion, 0.0, 1.0);
  float edgeDist = abs(vLocalY - scanY);
  float laserBand = (uReveal < 0.999) ? smoothstep(span * 0.1, 0.0, edgeDist) : 0.0;
  float flickerPulse = 1.0 - (0.5 + 0.5 * sin(uTime * 23.0 * motionMask)) * clamp(uFlicker, 0.0, 0.8) * 0.35 * motionMask;

  float alpha = clamp((0.55 + laserBand * 0.45) * flickerPulse, 0.0, 1.0);
  vec3 finalColor = uWireColor + vec3(0.5, 0.9, 1.0) * laserBand * 0.5;
  gl_FragColor = vec4(finalColor, alpha);
}
`;

export function createHologramBodyMaterial(
  options: HologramBodyMaterialOptions,
): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    uniforms: {
      uColor: { value: new THREE.Color(options.color) },
      uTime: { value: 0 },
      uScanlineDensity: { value: options.scanlineDensity },
      uFresnelPower: { value: options.fresnelPower },
      uFlicker: { value: options.flicker },
      uReveal: { value: 1 },
      uMinY: { value: options.minY },
      uMaxY: { value: options.maxY },
      uReducedMotion: { value: 0 },
    },
    vertexShader: BODY_VERTEX_SHADER,
    fragmentShader: BODY_FRAGMENT_SHADER,
  });
}

export function createHologramWireMaterial(
  options: HologramWireMaterialOptions,
): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: {
      uWireColor: { value: new THREE.Color(options.wireColor) },
      uTime: { value: 0 },
      uFlicker: { value: options.flicker },
      uReveal: { value: 1 },
      uMinY: { value: options.minY },
      uMaxY: { value: options.maxY },
      uReducedMotion: { value: 0 },
    },
    vertexShader: WIRE_VERTEX_SHADER,
    fragmentShader: WIRE_FRAGMENT_SHADER,
  });
}

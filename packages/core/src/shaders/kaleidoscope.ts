import * as THREE from "three";
import { clampKaleidoscopeSegments } from "../geometry/kaleidoscope";

export interface KaleidoscopeMaterialOptions {
  texture: THREE.Texture | null;
  color: THREE.ColorRepresentation;
  backgroundColor: THREE.ColorRepresentation;
  segments: number;
  zoom: number;
  waveAmplitude: number;
}

const VERTEX_SHADER = `
  uniform float uTime;
  uniform float uWaveAmplitude;

  varying vec2 vUv;
  varying float vRadius;

  void main() {
    vUv = uv;
    vec2 centered = (uv - 0.5) * 2.0;
    float r = length(centered);
    vRadius = r;

    vec3 displaced = position;
    float ripple = sin(r * 7.5 - uTime * 2.2) * cos(atan(centered.y, centered.x) * 2.0 + uTime * 0.8);
    displaced.z += ripple * uWaveAmplitude * smoothstep(0.0, 0.9, r);

    gl_Position = projectionMatrix * modelViewMatrix * vec4(displaced, 1.0);
  }
`;

const FRAGMENT_SHADER = `
  uniform float uTime;
  uniform sampler2D uMap;
  uniform float uHasTexture;
  uniform vec3 uColor;
  uniform vec3 uBackgroundColor;
  uniform float uSegments;
  uniform float uZoom;

  varying vec2 vUv;
  varying float vRadius;

  void main() {
    if (vRadius > 1.0) {
      discard;
    }

    vec2 p = (vUv - 0.5) * 2.0;
    float r = length(p);
    float angle = atan(p.y, p.x) + uTime * 0.28;

    float safeSegments = max(2.0, floor(uSegments + 0.5));
    float wedge = 6.28318530718 / safeSegments;
    float halfWedge = wedge * 0.5;
    float folded = mod(angle, wedge);
    if (folded < 0.0) {
      folded += wedge;
    }
    folded = folded > halfWedge ? wedge - folded : folded;

    float safeZoom = max(0.35, uZoom);
    vec2 mirrorUv = vec2(cos(folded), sin(folded)) * (r / safeZoom);
    vec2 sampleUv = vec2(
      fract(mirrorUv.x * 0.72 + uTime * 0.14),
      fract(mirrorUv.y * 0.72 + 0.5 + sin(uTime * 0.45) * 0.08)
    );

    float rim = smoothstep(0.72, 1.0, r);
    float ca = rim * 0.018;

    vec3 col;
    if (uHasTexture > 0.5) {
      float texR = texture2D(uMap, sampleUv + vec2(ca, 0.0)).r;
      float texG = texture2D(uMap, sampleUv).g;
      float texB = texture2D(uMap, sampleUv - vec2(ca, 0.0)).b;
      col = vec3(texR, texG, texB);
    } else {
      float stripe = smoothstep(0.25, 0.75, sin(mirrorUv.x * 18.0 - uTime * 2.0) * 0.5 + 0.5);
      float rings = smoothstep(0.3, 0.8, cos(r * 14.0 - uTime * 1.5) * 0.5 + 0.5);
      col = mix(uBackgroundColor, uColor, clamp(stripe * rings, 0.0, 1.0));
    }

    float edgeFade = 1.0 - smoothstep(0.94, 1.0, r);
    float vignette = 0.88 + 0.18 * (1.0 - r * 0.65);
    col *= vignette;
    float rimGlow = smoothstep(0.86, 0.99, r) * (1.0 - smoothstep(0.99, 1.0, r));
    col += uColor * rimGlow * 0.35;

    gl_FragColor = vec4(col, edgeFade);
  }
`;

export function createKaleidoscopeMaterial(
  options: KaleidoscopeMaterialOptions,
): THREE.ShaderMaterial {
  const safeZoom = Number.isFinite(options.zoom) ? Math.max(0.35, options.zoom) : 1.2;
  const safeWave = Number.isFinite(options.waveAmplitude) ? options.waveAmplitude : 8;

  return new THREE.ShaderMaterial({
    vertexShader: VERTEX_SHADER,
    fragmentShader: FRAGMENT_SHADER,
    transparent: true,
    side: THREE.DoubleSide,
    uniforms: {
      uTime: { value: 0 },
      uMap: { value: options.texture },
      uHasTexture: { value: options.texture ? 1 : 0 },
      uColor: { value: new THREE.Color(options.color) },
      uBackgroundColor: { value: new THREE.Color(options.backgroundColor) },
      uSegments: { value: clampKaleidoscopeSegments(options.segments) },
      uZoom: { value: safeZoom },
      uWaveAmplitude: { value: safeWave },
    },
  });
}

import * as THREE from "three";

export type AsciiMaterialOptions = {
  atlasTexture: THREE.Texture | null;
  atlasCols: number;
  color: THREE.ColorRepresentation;
};

const VERTEX_SHADER = `
attribute float aCharIndex;
attribute float aBrightness;

varying vec2 vUv;
varying float vCharIndex;
varying float vBrightness;

void main() {
  vUv = uv;
  vCharIndex = aCharIndex;
  vBrightness = aBrightness;
  vec4 mvPosition = modelViewMatrix * instanceMatrix * vec4(position, 1.0);
  gl_Position = projectionMatrix * mvPosition;
}
`;

const FRAGMENT_SHADER = `
uniform sampler2D uAtlas;
uniform float uHasAtlas;
uniform float uAtlasCols;
uniform vec3 uColor;

varying vec2 vUv;
varying float vCharIndex;
varying float vBrightness;

void main() {
  float cols = max(1.0, uAtlasCols);
  vec2 atlasUv = vec2((clamp(vUv.x, 0.02, 0.98) + floor(vCharIndex)) / cols, vUv.y);
  float mask = uHasAtlas > 0.5 ? texture2D(uAtlas, atlasUv).a : 1.0;
  if (mask < 0.08) {
    discard;
  }

  vec3 highlight = mix(uColor, vec3(0.92, 1.0, 0.96), smoothstep(0.82, 1.0, vBrightness) * 0.65);
  gl_FragColor = vec4(highlight * (0.45 + vBrightness * 0.85), clamp(mask * vBrightness, 0.0, 1.0));
}
`;

export function createAsciiInstancedMaterial(options: AsciiMaterialOptions): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    uniforms: {
      uAtlas: { value: options.atlasTexture },
      uHasAtlas: { value: options.atlasTexture ? 1 : 0 },
      uAtlasCols: { value: Math.max(1, options.atlasCols) },
      uColor: { value: new THREE.Color(options.color) },
    },
    vertexShader: VERTEX_SHADER,
    fragmentShader: FRAGMENT_SHADER,
  });
}

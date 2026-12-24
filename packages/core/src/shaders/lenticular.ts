import * as THREE from "three";

export type LenticularMaterialOptions = {
  textureA: THREE.Texture | null;
  textureB: THREE.Texture | null;
  sheenIntensity: number;
};

const VERTEX_SHADER = `
attribute float aFaceSide;

varying vec2 vUv;
varying float vFaceSide;
varying vec3 vNormalView;
varying vec3 vViewDir;

void main() {
  vUv = uv;
  vFaceSide = aFaceSide;
  vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
  vNormalView = normalize(normalMatrix * normal);
  vViewDir = normalize(-mvPos.xyz);
  gl_Position = projectionMatrix * mvPos;
}
`;

const FRAGMENT_SHADER = `
uniform sampler2D uTextureA;
uniform sampler2D uTextureB;
uniform float uHasTextureA;
uniform float uHasTextureB;
uniform float uSheenIntensity;
uniform vec3 uFallbackA;
uniform vec3 uFallbackB;

varying vec2 vUv;
varying float vFaceSide;
varying vec3 vNormalView;
varying vec3 vViewDir;

void main() {
  vec3 colorA = uHasTextureA > 0.5 ? texture2D(uTextureA, vUv).rgb : uFallbackA;
  vec3 colorB = uHasTextureB > 0.5 ? texture2D(uTextureB, vUv).rgb : uFallbackB;
  vec3 base = vFaceSide < 0.5 ? colorA : colorB;

  vec3 n = normalize(vNormalView);
  vec3 v = normalize(vViewDir);
  float ndv = max(dot(n, v), 0.0);
  float fresnel = pow(1.0 - ndv, 2.5);
  float shade = 0.55 + 0.45 * ndv;
  float ridge = smoothstep(0.45, 0.5, abs(vUv.x - 0.5));
  vec3 finalColor = base * shade + vec3(fresnel * uSheenIntensity * 0.45) + vec3(ridge * 0.05);

  gl_FragColor = vec4(finalColor, 1.0);
}
`;

export function createLenticularMaterial(options: LenticularMaterialOptions): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    vertexShader: VERTEX_SHADER,
    fragmentShader: FRAGMENT_SHADER,
    uniforms: {
      uTextureA: { value: options.textureA },
      uTextureB: { value: options.textureB },
      uHasTextureA: { value: options.textureA ? 1 : 0 },
      uHasTextureB: { value: options.textureB ? 1 : 0 },
      uSheenIntensity: {
        value: Number.isFinite(options.sheenIntensity) ? options.sheenIntensity : 0.65,
      },
      uFallbackA: { value: new THREE.Color(0xffdb33) },
      uFallbackB: { value: new THREE.Color(0x22d3ee) },
    },
    side: THREE.DoubleSide,
  });
}

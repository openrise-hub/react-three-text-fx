import * as THREE from "three";
import { MAX_METABALLS } from "../geometry/metaball";

export type MetaballMaterialOptions = {
  color: THREE.ColorRepresentation;
  accentColor: THREE.ColorRepresentation;
  smoothness: number;
};

const VERTEX_SHADER = `
varying vec3 vLocalPos;

void main() {
  vLocalPos = position;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`;

const FRAGMENT_SHADER = `
const int MAX_BALLS = ${MAX_METABALLS};

uniform vec4 uBalls[MAX_BALLS];
uniform int uBallCount;
uniform float uSmoothness;
uniform vec3 uColor;
uniform vec3 uAccentColor;

varying vec3 vLocalPos;

float sminPoly(float a, float b, float k) {
  float safeK = max(0.001, k);
  float h = clamp(0.5 + 0.5 * (b - a) / safeK, 0.0, 1.0);
  return mix(b, a, h) - safeK * h * (1.0 - h);
}

float mapField(vec3 p) {
  float d = 1000.0;
  for (int i = 0; i < MAX_BALLS; i++) {
    if (i >= uBallCount) {
      break;
    }
    vec4 b = uBalls[i];
    float sphereDist = length(p - b.xyz) - b.w;
    d = i == 0 ? sphereDist : sminPoly(d, sphereDist, uSmoothness);
  }
  return d;
}

vec3 calcNormal(vec3 p) {
  float e = 0.65;
  vec3 grad = vec3(
    mapField(p + vec3(e, 0.0, 0.0)) - mapField(p - vec3(e, 0.0, 0.0)),
    mapField(p + vec3(0.0, e, 0.0)) - mapField(p - vec3(0.0, e, 0.0)),
    mapField(p + vec3(0.0, 0.0, e)) - mapField(p - vec3(0.0, 0.0, e))
  );
  float len = length(grad);
  return len > 0.0001 ? grad / len : vec3(0.0, 0.0, 1.0);
}

void main() {
  if (uBallCount <= 0) {
    discard;
  }

  vec3 ro = vec3(vLocalPos.xy, 120.0);
  vec3 rd = normalize(vec3(vLocalPos.xy * 0.0014, -1.0));
  float t = 0.0;
  bool hit = false;

  for (int step = 0; step < 36; step++) {
    vec3 p = ro + rd * t;
    float d = mapField(p);
    if (d < 0.45) {
      hit = true;
      break;
    }
    if (t > 240.0) {
      break;
    }
    t += max(0.4, d * 0.85);
  }

  if (!hit) {
    discard;
  }

  vec3 p = ro + rd * t;
  vec3 n = calcNormal(p);
  vec3 v = -rd;
  vec3 l = normalize(vec3(0.45, 0.65, 0.78));
  vec3 h = normalize(l + v);

  float diff = max(dot(n, l), 0.0);
  float spec = pow(max(dot(n, h), 0.0), 42.0);
  float fresnel = pow(1.0 - max(dot(n, v), 0.0), 3.0);

  vec3 body = mix(uColor, uAccentColor, fresnel * 0.85);
  vec3 col = body * (0.28 + 0.78 * diff) + vec3(spec * 0.95) + uAccentColor * fresnel * 0.45;
  gl_FragColor = vec4(col, 1.0);
}
`;

export function createMetaballMaterial(options: MetaballMaterialOptions): THREE.ShaderMaterial {
  const balls: THREE.Vector4[] = [];
  for (let i = 0; i < MAX_METABALLS; i += 1) {
    balls.push(new THREE.Vector4(0, 0, 0, 0));
  }

  return new THREE.ShaderMaterial({
    vertexShader: VERTEX_SHADER,
    fragmentShader: FRAGMENT_SHADER,
    uniforms: {
      uBalls: { value: balls },
      uBallCount: { value: 0 },
      uSmoothness: {
        value: Number.isFinite(options.smoothness) ? Math.max(2, options.smoothness) : 14,
      },
      uColor: { value: new THREE.Color(options.color) },
      uAccentColor: { value: new THREE.Color(options.accentColor) },
    },
    transparent: true,
    depthWrite: true,
    side: THREE.FrontSide,
  });
}

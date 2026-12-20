import * as THREE from "three";

export type MeltingUniforms = {
  uTime: { value: number };
  uMeltAmount: { value: number };
  uDripFrequency: { value: number };
  uViscosity: { value: number };
  uFloorY: { value: number };
  uReducedMotion: { value: number };
};

export type MeltingMaterialOptions = {
  color: THREE.ColorRepresentation;
  specular: THREE.ColorRepresentation;
  shininess: number;
  meltAmount: number;
  dripFrequency: number;
  viscosity: number;
  floorY: number;
};

type ShaderLike = {
  uniforms: Record<string, { value: unknown }>;
  vertexShader: string;
};

export function patchMeltingVertexShader(vertexShader: string): string {
  return vertexShader
    .replace(
      "#include <common>",
      [
        "#include <common>",
        "attribute float aHeight;",
        "attribute float aSeed;",
        "uniform float uTime;",
        "uniform float uMeltAmount;",
        "uniform float uDripFrequency;",
        "uniform float uViscosity;",
        "uniform float uFloorY;",
        "uniform float uReducedMotion;",
      ].join("\n"),
    )
    .replace(
      "#include <beginnormal_vertex>",
      [
        "#include <beginnormal_vertex>",
        "float meltMotionMask = 1.0 - clamp(uReducedMotion, 0.0, 1.0);",
        "float meltFreq = max(0.001, uDripFrequency);",
        "float meltWaveA = sin(position.x * meltFreq + uTime * 1.15 + aSeed * 6.28318);",
        "float meltWaveB = cos(position.x * meltFreq * 2.15 - uTime * 0.72 + position.z * 0.14);",
        "float meltMask = pow(max(0.0, 1.0 - aHeight), 1.45);",
        "float meltPulse = 0.55 + 0.45 * sin(uTime * 0.9);",
        "float meltStreak = clamp(0.45 + 0.55 * (meltWaveA * 0.65 + meltWaveB * 0.35), 0.0, 1.0);",
        "float meltSlope = cos(position.x * meltFreq + uTime * 1.15 + aSeed * 6.28318) * meltFreq;",
        "objectNormal = normalize(objectNormal + vec3(-meltSlope * meltMask * uMeltAmount * 0.25 * meltMotionMask, 0.18 * meltMask * meltMotionMask, 0.0));",
      ].join("\n"),
    )
    .replace(
      "#include <begin_vertex>",
      [
        "#include <begin_vertex>",
        "float meltDrop = uMeltAmount * meltStreak * meltMask * meltPulse * meltMotionMask;",
        "float rawY = transformed.y - meltDrop;",
        "float poolBlend = smoothstep(uFloorY + 12.0, uFloorY, rawY);",
        "transformed.y = max(uFloorY, rawY);",
        "float bulge = poolBlend * uMeltAmount * 0.28 * max(0.1, uViscosity) * meltMotionMask;",
        "transformed.z += bulge * sign(transformed.z + 0.001);",
        "transformed.x += bulge * 0.45 * sin(position.x * meltFreq * 0.6);",
      ].join("\n"),
    );
}

export function createMeltingMaterial(options: MeltingMaterialOptions): THREE.MeshPhongMaterial {
  const meltingUniforms: MeltingUniforms = {
    uTime: { value: 0 },
    uMeltAmount: { value: options.meltAmount },
    uDripFrequency: { value: options.dripFrequency },
    uViscosity: { value: options.viscosity },
    uFloorY: { value: options.floorY },
    uReducedMotion: { value: 0 },
  };

  const material = new THREE.MeshPhongMaterial({
    color: new THREE.Color(options.color),
    specular: new THREE.Color(options.specular),
    shininess: options.shininess,
    side: THREE.DoubleSide,
  });

  material.userData.meltingUniforms = meltingUniforms;

  material.onBeforeCompile = (shader: ShaderLike) => {
    shader.uniforms.uTime = meltingUniforms.uTime;
    shader.uniforms.uMeltAmount = meltingUniforms.uMeltAmount;
    shader.uniforms.uDripFrequency = meltingUniforms.uDripFrequency;
    shader.uniforms.uViscosity = meltingUniforms.uViscosity;
    shader.uniforms.uFloorY = meltingUniforms.uFloorY;
    shader.uniforms.uReducedMotion = meltingUniforms.uReducedMotion;
    shader.vertexShader = patchMeltingVertexShader(shader.vertexShader);
  };

  material.customProgramCacheKey = () => "melting-text-phong-v1";
  material.needsUpdate = true;

  return material;
}

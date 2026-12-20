import * as THREE from "three";

export type TwistUniforms = {
  uTime: { value: number };
  uTwist: { value: number };
  uWaveAmplitude: { value: number };
  uWaveFrequency: { value: number };
  uReducedMotion: { value: number };
};

export type TwistMaterialOptions = {
  color: THREE.ColorRepresentation;
  specular: THREE.ColorRepresentation;
  shininess: number;
  twist: number;
  waveAmplitude: number;
  waveFrequency: number;
};

type ShaderLike = {
  uniforms: Record<string, { value: unknown }>;
  vertexShader: string;
};

export function patchTwistVertexShader(vertexShader: string): string {
  return vertexShader
    .replace(
      "#include <common>",
      [
        "#include <common>",
        "uniform float uTime;",
        "uniform float uTwist;",
        "uniform float uWaveAmplitude;",
        "uniform float uWaveFrequency;",
        "uniform float uReducedMotion;",
      ].join("\n"),
    )
    .replace(
      "#include <beginnormal_vertex>",
      [
        "#include <beginnormal_vertex>",
        "float motionMask = 1.0 - clamp(uReducedMotion, 0.0, 1.0);",
        "float twistAngle = (position.x * uTwist + sin(uTime * 1.15) * 0.65) * motionMask;",
        "float ct = cos(twistAngle);",
        "float st = sin(twistAngle);",
        "mat2 twistRot = mat2(ct, -st, st, ct);",
        "objectNormal.yz = twistRot * objectNormal.yz;",
      ].join("\n"),
    )
    .replace(
      "#include <begin_vertex>",
      [
        "#include <begin_vertex>",
        "transformed.yz = twistRot * transformed.yz;",
        "transformed.y += sin(position.x * uWaveFrequency + uTime * 2.2) * uWaveAmplitude * motionMask;",
        "transformed.z += cos(position.x * uWaveFrequency * 0.8 + uTime * 1.7) * uWaveAmplitude * 0.45 * motionMask;",
      ].join("\n"),
    );
}

export function createTwistMaterial(options: TwistMaterialOptions): THREE.MeshPhongMaterial {
  const twistUniforms: TwistUniforms = {
    uTime: { value: 0 },
    uTwist: { value: options.twist },
    uWaveAmplitude: { value: options.waveAmplitude },
    uWaveFrequency: { value: options.waveFrequency },
    uReducedMotion: { value: 0 },
  };

  const material = new THREE.MeshPhongMaterial({
    color: new THREE.Color(options.color),
    specular: new THREE.Color(options.specular),
    shininess: options.shininess,
    side: THREE.DoubleSide,
  });

  material.userData.twistUniforms = twistUniforms;

  material.onBeforeCompile = (shader: ShaderLike) => {
    shader.uniforms.uTime = twistUniforms.uTime;
    shader.uniforms.uTwist = twistUniforms.uTwist;
    shader.uniforms.uWaveAmplitude = twistUniforms.uWaveAmplitude;
    shader.uniforms.uWaveFrequency = twistUniforms.uWaveFrequency;
    shader.uniforms.uReducedMotion = twistUniforms.uReducedMotion;
    shader.vertexShader = patchTwistVertexShader(shader.vertexShader);
  };

  material.customProgramCacheKey = () => "twist-ribbon-phong-v1";
  material.needsUpdate = true;

  return material;
}

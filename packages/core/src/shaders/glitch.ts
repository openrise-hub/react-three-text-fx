import * as THREE from "three";

export type GlitchUniforms = {
  uTime: { value: number };
  uIntensity: { value: number };
  uSliceCount: { value: number };
  uBurst: { value: number };
  uChromaticOffset: { value: number };
  uScanlineDensity: { value: number };
};

export type GlitchMaterialOptions = {
  color: THREE.ColorRepresentation;
  specular: THREE.ColorRepresentation;
  shininess: number;
  intensity: number;
  sliceCount: number;
  chromaticOffset: number;
  scanlineDensity: number;
};

type ShaderLike = {
  uniforms: Record<string, { value: unknown }>;
  vertexShader: string;
  fragmentShader: string;
};

const GLITCH_VERTEX_HELPERS = `
float glitchHash(float n) {
  return fract(sin(n) * 43758.5453123);
}
`;

export function computeGlitchBurst(
  elapsedTime: number,
  interval: number,
  intensity: number,
  reducedMotion: boolean,
): number {
  if (reducedMotion || interval <= 0 || intensity <= 0) {
    return 0;
  }

  const cyclePosition = (elapsedTime % interval) / interval;
  const activeWindow = 0.22;
  if (cyclePosition > activeWindow) {
    return 0;
  }

  const localPhase = cyclePosition / activeWindow;
  const envelope = Math.sin(localPhase * Math.PI);
  const flicker = 0.55 + 0.45 * Math.abs(Math.sin(elapsedTime * 37.0));
  return THREE.MathUtils.clamp(envelope * flicker * intensity, 0, 1);
}

export function patchGlitchShaders(
  vertexShader: string,
  fragmentShader: string,
): { vertexShader: string; fragmentShader: string } {
  const patchedVertex = vertexShader
    .replace(
      "#include <common>",
      [
        "#include <common>",
        "uniform float uTime;",
        "uniform float uIntensity;",
        "uniform float uSliceCount;",
        "uniform float uBurst;",
        "varying vec3 vGlitchPos;",
        GLITCH_VERTEX_HELPERS,
      ].join("\n"),
    )
    .replace(
      "#include <begin_vertex>",
      [
        "#include <begin_vertex>",
        "vGlitchPos = position;",
        "float safeSlices = max(uSliceCount, 1.0);",
        "float sliceBand = floor(position.y * 0.08 * safeSlices);",
        "float timeStep = floor(uTime * 18.0);",
        "float noise = glitchHash(sliceBand * 17.13 + timeStep * 31.7) * 2.0 - 1.0;",
        "float mask = step(0.32, abs(noise));",
        "float offsetX = noise * mask * uBurst * uIntensity * 14.0;",
        "transformed.x += offsetX;",
      ].join("\n"),
    );

  const patchedFragment = fragmentShader
    .replace(
      "#include <common>",
      [
        "#include <common>",
        "uniform float uTime;",
        "uniform float uBurst;",
        "uniform float uChromaticOffset;",
        "uniform float uScanlineDensity;",
        "varying vec3 vGlitchPos;",
      ].join("\n"),
    )
    .replace(
      "#include <dithering_fragment>",
      [
        "float scanWave = 0.5 + 0.5 * sin(vGlitchPos.y * max(uScanlineDensity, 0.05) * 4.5 + uTime * 22.0);",
        "float scanMask = 1.0 - (uBurst * uScanlineDensity * 0.24 * scanWave);",
        "float shift = uBurst * uChromaticOffset;",
        "vec3 chromaTint = vec3(1.0 + shift * 0.65, 1.0 - shift * 0.2, 1.0 + shift * 0.5);",
        "gl_FragColor.rgb *= scanMask * chromaTint;",
        "#include <dithering_fragment>",
      ].join("\n"),
    );

  return {
    vertexShader: patchedVertex,
    fragmentShader: patchedFragment,
  };
}

export function createGlitchMaterial(options: GlitchMaterialOptions): THREE.MeshPhongMaterial {
  const glitchUniforms: GlitchUniforms = {
    uTime: { value: 0 },
    uIntensity: { value: options.intensity },
    uSliceCount: { value: options.sliceCount },
    uBurst: { value: 0 },
    uChromaticOffset: { value: options.chromaticOffset },
    uScanlineDensity: { value: options.scanlineDensity },
  };

  const material = new THREE.MeshPhongMaterial({
    color: new THREE.Color(options.color),
    specular: new THREE.Color(options.specular),
    shininess: options.shininess,
    side: THREE.DoubleSide,
  });

  material.userData.glitchUniforms = glitchUniforms;

  material.onBeforeCompile = (shader: ShaderLike) => {
    shader.uniforms.uTime = glitchUniforms.uTime;
    shader.uniforms.uIntensity = glitchUniforms.uIntensity;
    shader.uniforms.uSliceCount = glitchUniforms.uSliceCount;
    shader.uniforms.uBurst = glitchUniforms.uBurst;
    shader.uniforms.uChromaticOffset = glitchUniforms.uChromaticOffset;
    shader.uniforms.uScanlineDensity = glitchUniforms.uScanlineDensity;

    const patched = patchGlitchShaders(shader.vertexShader, shader.fragmentShader);
    shader.vertexShader = patched.vertexShader;
    shader.fragmentShader = patched.fragmentShader;
  };

  material.customProgramCacheKey = () => "glitch-text-phong-v1";
  material.needsUpdate = true;

  return material;
}

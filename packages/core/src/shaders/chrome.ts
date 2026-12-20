import * as THREE from "three";

export type LiquidChromeFinish = "chrome" | "glass" | "iridescent";

export type LiquidFinishParams = {
  metalness: number;
  roughness: number;
  transmission: number;
  ior: number;
  thickness: number;
  iridescence: number;
  clearcoat: number;
  envMapIntensity: number;
};

export type LiquidChromeUniforms = {
  uTime: { value: number };
  uWaveAmplitude: { value: number };
  uWaveFrequency: { value: number };
  uReducedMotion: { value: number };
};

export type LiquidChromeMaterialOptions = {
  color: THREE.ColorRepresentation;
  finish: LiquidChromeFinish;
  roughness?: number;
  metalness?: number;
  transmission?: number;
  waveAmplitude: number;
  waveFrequency: number;
};

type ShaderLike = {
  uniforms: Record<string, { value: unknown }>;
  vertexShader: string;
};

export function getLiquidFinishParams(finish: LiquidChromeFinish): LiquidFinishParams {
  if (finish === "glass") {
    return {
      metalness: 0.04,
      roughness: 0.05,
      transmission: 0.92,
      ior: 1.48,
      thickness: 20,
      iridescence: 0.25,
      clearcoat: 1,
      envMapIntensity: 1.9,
    };
  }

  if (finish === "iridescent") {
    return {
      metalness: 0.85,
      roughness: 0.12,
      transmission: 0,
      ior: 1.5,
      thickness: 0,
      iridescence: 1,
      clearcoat: 0.9,
      envMapIntensity: 2.0,
    };
  }

  return {
    metalness: 0.96,
    roughness: 0.08,
    transmission: 0,
    ior: 1.5,
    thickness: 0,
    iridescence: 0.15,
    clearcoat: 1,
    envMapIntensity: 2.1,
  };
}

export function createStudioEnvironmentScene(): THREE.Scene {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x090a10);

  const panels: Array<{
    color: number;
    position: [number, number, number];
    rotation: [number, number, number];
    size: [number, number, number];
  }> = [
    { color: 0xffffff, position: [0, 8, 2], rotation: [0, 0, 0], size: [18, 0.8, 4] },
    { color: 0xffdb33, position: [-10, 2, 4], rotation: [0, 0.65, 0], size: [1.4, 14, 4] },
    { color: 0x22d3ee, position: [10, -1, 4], rotation: [0, -0.65, 0], size: [1.4, 14, 4] },
    { color: 0xf4f4f8, position: [0, -6, 8], rotation: [0.35, 0, 0], size: [16, 1.2, 2] },
    { color: 0xff6b8b, position: [0, 4, -8], rotation: [0, 0, 0], size: [14, 3.2, 1] },
  ];

  for (const panel of panels) {
    const geometry = new THREE.BoxGeometry(panel.size[0], panel.size[1], panel.size[2]);
    const material = new THREE.MeshBasicMaterial({ color: panel.color });
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(panel.position[0], panel.position[1], panel.position[2]);
    mesh.rotation.set(panel.rotation[0], panel.rotation[1], panel.rotation[2]);
    scene.add(mesh);
  }

  return scene;
}

export function disposeStudioEnvironmentScene(scene: THREE.Scene): void {
  const children = [...scene.children];
  for (const child of children) {
    if (child instanceof THREE.Mesh) {
      child.geometry.dispose();
      if (Array.isArray(child.material)) {
        for (const mat of child.material) {
          mat.dispose();
        }
      } else {
        child.material.dispose();
      }
    }
    scene.remove(child);
  }
}

export function patchLiquidChromeVertexShader(vertexShader: string): string {
  return vertexShader
    .replace(
      "#include <common>",
      [
        "#include <common>",
        "uniform float uTime;",
        "uniform float uWaveAmplitude;",
        "uniform float uWaveFrequency;",
        "uniform float uReducedMotion;",
      ].join("\n"),
    )
    .replace(
      "#include <beginnormal_vertex>",
      [
        "#include <beginnormal_vertex>",
        "float liquidMotionMask = 1.0 - clamp(uReducedMotion, 0.0, 1.0);",
        "float liquidFreq = max(0.001, uWaveFrequency);",
        "float liquidAmp = uWaveAmplitude * liquidMotionMask;",
        "float liquidPhaseA = position.x * liquidFreq + uTime * 1.85;",
        "float liquidPhaseB = position.y * liquidFreq * 1.35 - uTime * 1.4;",
        "float liquidDisp = sin(liquidPhaseA) * cos(liquidPhaseB);",
        "float liquidDx = cos(liquidPhaseA) * cos(liquidPhaseB) * liquidFreq * liquidAmp;",
        "float liquidDy = -sin(liquidPhaseA) * sin(liquidPhaseB) * liquidFreq * 1.35 * liquidAmp;",
        "objectNormal = normalize(objectNormal + vec3(-liquidDx * 0.45, -liquidDy * 0.45, 0.0));",
      ].join("\n"),
    )
    .replace(
      "#include <begin_vertex>",
      [
        "#include <begin_vertex>",
        "transformed.z += liquidDisp * liquidAmp;",
        "transformed.y += sin(position.x * liquidFreq * 0.6 + uTime * 1.15) * liquidAmp * 0.35;",
      ].join("\n"),
    );
}

export function createLiquidChromeMaterial(
  options: LiquidChromeMaterialOptions,
): THREE.MeshPhysicalMaterial {
  const defaults = getLiquidFinishParams(options.finish);
  const liquidChromeUniforms: LiquidChromeUniforms = {
    uTime: { value: 0 },
    uWaveAmplitude: { value: options.waveAmplitude },
    uWaveFrequency: { value: options.waveFrequency },
    uReducedMotion: { value: 0 },
  };

  const material = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(options.color),
    metalness: options.metalness ?? defaults.metalness,
    roughness: options.roughness ?? defaults.roughness,
    transmission: options.transmission ?? defaults.transmission,
    ior: defaults.ior,
    thickness: defaults.thickness,
    iridescence: defaults.iridescence,
    iridescenceIOR: 1.3,
    clearcoat: defaults.clearcoat,
    clearcoatRoughness: 0.06,
    envMapIntensity: defaults.envMapIntensity,
  });

  material.userData.liquidChromeUniforms = liquidChromeUniforms;

  material.onBeforeCompile = (shader: ShaderLike) => {
    shader.uniforms.uTime = liquidChromeUniforms.uTime;
    shader.uniforms.uWaveAmplitude = liquidChromeUniforms.uWaveAmplitude;
    shader.uniforms.uWaveFrequency = liquidChromeUniforms.uWaveFrequency;
    shader.uniforms.uReducedMotion = liquidChromeUniforms.uReducedMotion;
    shader.vertexShader = patchLiquidChromeVertexShader(shader.vertexShader);
  };

  material.customProgramCacheKey = () => "liquid-chrome-physical-v1";
  material.needsUpdate = true;

  return material;
}

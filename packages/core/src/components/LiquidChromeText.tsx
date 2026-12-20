import { useFrame, useLoader, useThree } from "@react-three/fiber";
import { forwardRef, useEffect, useImperativeHandle, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { FontLoader } from "three/examples/jsm/loaders/FontLoader.js";
import { buildCenteredLineGeometries, computeResponsiveScale, getTextKey } from "../geometry/text";
import { usePrefersReducedMotion } from "../hooks/usePrefersReducedMotion";
import {
  createLiquidChromeMaterial,
  createStudioEnvironmentScene,
  disposeStudioEnvironmentScene,
  getLiquidFinishParams,
  type LiquidChromeFinish,
  type LiquidChromeUniforms,
} from "../shaders/chrome";

export interface LiquidChromeTextHandle {
  play: () => void;
  pause: () => void;
  reset: () => void;
  setProgress: (progress: number) => void;
}

export interface LiquidChromeTextProps {
  text: string | string[];
  fontPath: string;
  color?: THREE.ColorRepresentation;
  finish?: LiquidChromeFinish;
  roughness?: number;
  metalness?: number;
  transmission?: number;
  fontSize?: number;
  depth?: number;
  curveSegments?: number;
  bevelSize?: number;
  bevelThickness?: number;
  waveAmplitude?: number;
  waveFrequency?: number;
  speed?: number;
  animationProgress?: number;
  autoplay?: boolean;
  respectReducedMotion?: boolean;
}

type LiquidChromeMeshData = {
  mesh: THREE.Mesh<THREE.BufferGeometry, THREE.MeshPhysicalMaterial>;
};

export const LiquidChromeText = forwardRef<LiquidChromeTextHandle, LiquidChromeTextProps>(
  function LiquidChromeText(
    {
      text,
      fontPath,
      color = 0xf5f5f5,
      finish = "chrome",
      roughness,
      metalness,
      transmission,
      fontSize = 58,
      depth = 18,
      curveSegments = 20,
      bevelSize = 2.4,
      bevelThickness = 2.4,
      waveAmplitude = 3.2,
      waveFrequency = 0.035,
      speed = 1,
      animationProgress,
      autoplay = true,
      respectReducedMotion = true,
    },
    ref,
  ) {
    const { gl, size } = useThree();
    const font = useLoader(FontLoader, fontPath);
    const prefersReducedMotion = usePrefersReducedMotion();
    const shouldReduceMotion = respectReducedMotion && prefersReducedMotion;

    const isPlayingRef = useRef(autoplay);
    const elapsedRef = useRef(0);
    const envTextureRef = useRef<THREE.Texture | null>(null);
    const meshDataRef = useRef<LiquidChromeMeshData[]>([]);
    const lastTransmissiveRef = useRef<boolean | null>(null);
    const initialOptionsRef = useRef({
      color,
      finish,
      roughness,
      metalness,
      transmission,
      waveAmplitude,
      waveFrequency,
    });

    const [meshes, setMeshes] = useState<LiquidChromeMeshData[]>([]);
    const textKey = getTextKey(text);
    const scale = useMemo(
      () => computeResponsiveScale(size.width, size.height),
      [size.height, size.width],
    );

    useEffect(() => {
      isPlayingRef.current = autoplay;
    }, [autoplay]);

    useEffect(() => {
      initialOptionsRef.current = {
        color,
        finish,
        roughness,
        metalness,
        transmission,
        waveAmplitude,
        waveFrequency,
      };
    }, [color, finish, metalness, roughness, transmission, waveAmplitude, waveFrequency]);

    useEffect(() => {
      const pmrem = new THREE.PMREMGenerator(gl);
      const studioScene = createStudioEnvironmentScene();
      const renderTarget = pmrem.fromScene(studioScene, 0.04);
      disposeStudioEnvironmentScene(studioScene);

      envTextureRef.current = renderTarget.texture;
      for (const item of meshDataRef.current) {
        item.mesh.material.envMap = renderTarget.texture;
        item.mesh.material.needsUpdate = true;
      }

      return () => {
        envTextureRef.current = null;
        renderTarget.dispose();
        pmrem.dispose();
      };
    }, [gl]);

    useEffect(() => {
      const lines = textKey.split("\u0000");
      const lineGeometries = buildCenteredLineGeometries(lines, {
        font,
        fontSize,
        depth,
        curveSegments,
        bevelSize,
        bevelThickness,
      });

      const material = createLiquidChromeMaterial(initialOptionsRef.current);
      if (envTextureRef.current) {
        material.envMap = envTextureRef.current;
      }
      lastTransmissiveRef.current = material.transmission > 0;

      const created = lineGeometries.map<LiquidChromeMeshData>(({ geometry, yOffset }) => {
        const mesh = new THREE.Mesh(geometry, material);
        mesh.position.y = yOffset;
        mesh.frustumCulled = false;
        return { mesh };
      });

      meshDataRef.current = created;
      setMeshes(created);

      return () => {
        meshDataRef.current = [];
        lastTransmissiveRef.current = null;
        for (const item of created) {
          item.mesh.geometry.dispose();
        }
        material.dispose();
      };
    }, [bevelSize, bevelThickness, curveSegments, depth, font, fontSize, textKey]);

    useEffect(() => {
      const first = meshes[0];
      if (!first) {
        return;
      }

      const material = first.mesh.material;
      const finishParams = getLiquidFinishParams(finish);
      const nextTransmission = transmission ?? finishParams.transmission;
      const isTransmissive = nextTransmission > 0;

      material.color.set(color);
      material.metalness = metalness ?? finishParams.metalness;
      material.roughness = roughness ?? finishParams.roughness;
      material.transmission = nextTransmission;
      material.ior = finishParams.ior;
      material.thickness = finishParams.thickness;
      material.iridescence = finishParams.iridescence;
      material.clearcoat = finishParams.clearcoat;
      material.envMapIntensity = finishParams.envMapIntensity;

      if (lastTransmissiveRef.current !== null && lastTransmissiveRef.current !== isTransmissive) {
        material.needsUpdate = true;
      }
      lastTransmissiveRef.current = isTransmissive;

      const uniforms = material.userData.liquidChromeUniforms as LiquidChromeUniforms | undefined;
      if (uniforms) {
        uniforms.uWaveAmplitude.value = waveAmplitude;
        uniforms.uWaveFrequency.value = waveFrequency;
        uniforms.uReducedMotion.value = shouldReduceMotion ? 1 : 0;
      }
    }, [
      color,
      finish,
      meshes,
      metalness,
      roughness,
      shouldReduceMotion,
      transmission,
      waveAmplitude,
      waveFrequency,
    ]);

    useImperativeHandle(
      ref,
      () => ({
        play: () => {
          isPlayingRef.current = true;
        },
        pause: () => {
          isPlayingRef.current = false;
        },
        reset: () => {
          elapsedRef.current = 0;
        },
        setProgress: (progress: number) => {
          elapsedRef.current = THREE.MathUtils.clamp(progress, 0, 1) * Math.PI * 2;
        },
      }),
      [],
    );

    useFrame((_, delta) => {
      const first = meshDataRef.current[0];
      const uniforms = first?.mesh.material.userData.liquidChromeUniforms as
        | LiquidChromeUniforms
        | undefined;
      if (!uniforms) {
        return;
      }

      if (shouldReduceMotion && animationProgress === undefined) {
        uniforms.uReducedMotion.value = 1;
        uniforms.uTime.value = 0;
        return;
      }

      uniforms.uReducedMotion.value = 0;
      if (animationProgress !== undefined) {
        elapsedRef.current = THREE.MathUtils.clamp(animationProgress, 0, 1) * Math.PI * 2;
      } else if (isPlayingRef.current) {
        elapsedRef.current += delta * Math.max(0.05, speed);
      }

      uniforms.uTime.value = elapsedRef.current;
    });

    return (
      <group scale={scale}>
        {meshes.map((item, index) => (
          <primitive key={`${textKey}-${index}`} object={item.mesh} />
        ))}
      </group>
    );
  },
);

export default LiquidChromeText;

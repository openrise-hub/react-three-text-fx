import { useFrame, useLoader, useThree } from "@react-three/fiber";
import { forwardRef, useEffect, useImperativeHandle, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { FontLoader } from "three/examples/jsm/loaders/FontLoader.js";
import { createMeltingTextGeometry } from "../geometry/melting";
import { buildCenteredLineGeometries, computeResponsiveScale, getTextKey } from "../geometry/text";
import { usePrefersReducedMotion } from "../hooks/usePrefersReducedMotion";
import { createMeltingMaterial, type MeltingUniforms } from "../shaders/melting";

export interface MeltingTextHandle {
  play: () => void;
  pause: () => void;
  reset: () => void;
  setProgress: (progress: number) => void;
}

export interface MeltingTextProps {
  text: string | string[];
  fontPath: string;
  color?: THREE.ColorRepresentation;
  specular?: THREE.ColorRepresentation;
  shininess?: number;
  fontSize?: number;
  depth?: number;
  curveSegments?: number;
  bevelSize?: number;
  bevelThickness?: number;
  maxEdgeLength?: number;
  meltAmount?: number;
  dripFrequency?: number;
  viscosity?: number;
  speed?: number;
  animationProgress?: number;
  autoplay?: boolean;
  respectReducedMotion?: boolean;
}

type MeltingMeshData = {
  mesh: THREE.Mesh<THREE.BufferGeometry, THREE.MeshPhongMaterial>;
};

export const MeltingText = forwardRef<MeltingTextHandle, MeltingTextProps>(function MeltingText(
  {
    text,
    fontPath,
    color = 0xff6b35,
    specular = 0xffffff,
    shininess = 90,
    fontSize = 62,
    depth = 18,
    curveSegments = 16,
    bevelSize = 2,
    bevelThickness = 2,
    maxEdgeLength = 14,
    meltAmount = 48,
    dripFrequency = 0.045,
    viscosity = 0.65,
    speed = 1,
    animationProgress,
    autoplay = true,
    respectReducedMotion = true,
  },
  ref,
) {
  const { size } = useThree();
  const font = useLoader(FontLoader, fontPath);
  const prefersReducedMotion = usePrefersReducedMotion();
  const shouldReduceMotion = respectReducedMotion && prefersReducedMotion;

  const isPlayingRef = useRef(autoplay);
  const elapsedRef = useRef(0);
  const meshDataRef = useRef<MeltingMeshData[]>([]);
  const initialOptionsRef = useRef({
    color,
    specular,
    shininess,
    meltAmount,
    dripFrequency,
    viscosity,
  });

  const [meshes, setMeshes] = useState<MeltingMeshData[]>([]);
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
      specular,
      shininess,
      meltAmount,
      dripFrequency,
      viscosity,
    };
  }, [color, dripFrequency, meltAmount, shininess, specular, viscosity]);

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

    const meltedLines = lineGeometries.map(({ geometry, yOffset }) => {
      const result = createMeltingTextGeometry(geometry, {
        maxEdgeLength,
        maxIterations: 3,
        maxTriangles: 14000,
      });
      return { geometry: result.geometry, minY: result.minY, yOffset };
    });

    const lowestMinY = meltedLines.reduce((acc, item) => Math.min(acc, item.minY), -fontSize * 0.5);

    const material = createMeltingMaterial({
      ...initialOptionsRef.current,
      floorY: lowestMinY - Math.max(12, fontSize * 0.55),
    });

    const created = meltedLines.map<MeltingMeshData>(({ geometry, yOffset }) => {
      const mesh = new THREE.Mesh(geometry, material);
      mesh.position.y = yOffset;
      mesh.frustumCulled = false;
      return { mesh };
    });

    meshDataRef.current = created;
    setMeshes(created);

    return () => {
      meshDataRef.current = [];
      for (const item of created) {
        item.mesh.geometry.dispose();
      }
      material.dispose();
    };
  }, [bevelSize, bevelThickness, curveSegments, depth, font, fontSize, maxEdgeLength, textKey]);

  useEffect(() => {
    const first = meshes[0];
    if (!first) {
      return;
    }

    const material = first.mesh.material;
    material.color.set(color);
    material.specular.set(specular);
    material.shininess = shininess;

    const uniforms = material.userData.meltingUniforms as MeltingUniforms | undefined;
    if (uniforms) {
      uniforms.uMeltAmount.value = meltAmount;
      uniforms.uDripFrequency.value = dripFrequency;
      uniforms.uViscosity.value = viscosity;
      uniforms.uReducedMotion.value = shouldReduceMotion ? 1 : 0;
    }
  }, [
    color,
    dripFrequency,
    meltAmount,
    meshes,
    shininess,
    shouldReduceMotion,
    specular,
    viscosity,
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
    const uniforms = first?.mesh.material.userData.meltingUniforms as MeltingUniforms | undefined;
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
});

export default MeltingText;

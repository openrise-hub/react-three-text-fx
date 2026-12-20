import { useFrame, useLoader, useThree } from "@react-three/fiber";
import { forwardRef, useEffect, useImperativeHandle, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { FontLoader } from "three/examples/jsm/loaders/FontLoader.js";
import { computeResponsiveScale, getTextKey } from "../geometry/text";
import {
  computeVoxelInstancePose,
  extractFontPolygons,
  type VoxelCell,
  voxelizePolygonShapes,
} from "../geometry/voxel";
import { usePrefersReducedMotion } from "../hooks/usePrefersReducedMotion";

export interface VoxelTextHandle {
  play: () => void;
  pause: () => void;
  reset: () => void;
  setProgress: (progress: number) => void;
}

export interface VoxelTextProps {
  text: string | string[];
  fontPath: string;
  color?: THREE.ColorRepresentation;
  specular?: THREE.ColorRepresentation;
  shininess?: number;
  fontSize?: number;
  curveSegments?: number;
  voxelSize?: number;
  depthLayers?: number;
  waveAmplitude?: number;
  tumble?: number;
  speed?: number;
  animationProgress?: number;
  autoplay?: boolean;
  respectReducedMotion?: boolean;
}

type VoxelMeshData = {
  mesh: THREE.InstancedMesh<THREE.BoxGeometry, THREE.MeshPhongMaterial>;
  cells: VoxelCell[];
};

const DUMMY_OBJECT = new THREE.Object3D();

export const VoxelText = forwardRef<VoxelTextHandle, VoxelTextProps>(function VoxelText(
  {
    text,
    fontPath,
    color = 0xffdb33,
    specular = 0xffffff,
    shininess = 24,
    fontSize = 68,
    curveSegments = 10,
    voxelSize = 7,
    depthLayers = 2,
    waveAmplitude = 14,
    tumble = 0.85,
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
  const dataRef = useRef<VoxelMeshData | null>(null);
  const initialAppearanceRef = useRef({ color, specular, shininess });

  const [meshData, setMeshData] = useState<VoxelMeshData | null>(null);
  const textKey = getTextKey(text);
  const scale = useMemo(
    () => computeResponsiveScale(size.width, size.height),
    [size.height, size.width],
  );

  useEffect(() => {
    isPlayingRef.current = autoplay;
  }, [autoplay]);

  useEffect(() => {
    initialAppearanceRef.current = { color, specular, shininess };
  }, [color, shininess, specular]);

  useEffect(() => {
    const lines = textKey.split("\u0000");
    const polygons = extractFontPolygons(font, lines, fontSize, curveSegments);
    const cells = voxelizePolygonShapes(polygons, {
      voxelSize: Math.max(2, voxelSize),
      depthLayers: Math.max(1, Math.min(4, Math.floor(depthLayers))),
      maxVoxels: 4500,
    });

    const boxSize = Math.max(1.5, voxelSize * 0.88);
    const geometry = new THREE.BoxGeometry(boxSize, boxSize, boxSize);
    const appearance = initialAppearanceRef.current;
    const material = new THREE.MeshPhongMaterial({
      color: new THREE.Color(appearance.color),
      specular: new THREE.Color(appearance.specular),
      shininess: appearance.shininess,
    });

    const mesh = new THREE.InstancedMesh(geometry, material, Math.max(1, cells.length));
    mesh.count = cells.length;
    mesh.frustumCulled = false;

    for (let i = 0; i < cells.length; i += 1) {
      const cell = cells[i];
      DUMMY_OBJECT.position.set(cell.x, cell.y, cell.z);
      DUMMY_OBJECT.rotation.set(0, 0, 0);
      DUMMY_OBJECT.scale.set(1, 1, 1);
      DUMMY_OBJECT.updateMatrix();
      mesh.setMatrixAt(i, DUMMY_OBJECT.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;

    const next: VoxelMeshData = { mesh, cells };
    dataRef.current = next;
    setMeshData(next);

    return () => {
      dataRef.current = null;
      geometry.dispose();
      material.dispose();
    };
  }, [curveSegments, depthLayers, font, fontSize, textKey, voxelSize]);

  useEffect(() => {
    if (!meshData) {
      return;
    }
    meshData.mesh.material.color.set(color);
    meshData.mesh.material.specular.set(specular);
    meshData.mesh.material.shininess = shininess;
  }, [color, meshData, shininess, specular]);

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
    const current = dataRef.current;
    if (!current || current.cells.length === 0) {
      return;
    }

    if (animationProgress !== undefined) {
      elapsedRef.current = THREE.MathUtils.clamp(animationProgress, 0, 1) * Math.PI * 2;
    } else if (!shouldReduceMotion && isPlayingRef.current) {
      elapsedRef.current += delta * Math.max(0.05, speed);
    }

    const activeTime =
      shouldReduceMotion && animationProgress === undefined ? 0 : elapsedRef.current;
    const isStatic = shouldReduceMotion && animationProgress === undefined;

    for (let i = 0; i < current.cells.length; i += 1) {
      const pose = computeVoxelInstancePose(
        current.cells[i],
        activeTime,
        waveAmplitude,
        tumble,
        isStatic,
      );
      DUMMY_OBJECT.position.set(pose.position[0], pose.position[1], pose.position[2]);
      DUMMY_OBJECT.rotation.set(pose.rotation[0], pose.rotation[1], pose.rotation[2]);
      DUMMY_OBJECT.scale.set(1, 1, 1);
      DUMMY_OBJECT.updateMatrix();
      current.mesh.setMatrixAt(i, DUMMY_OBJECT.matrix);
    }

    current.mesh.instanceMatrix.needsUpdate = true;
  });

  if (!meshData) {
    return null;
  }

  return (
    <group scale={scale}>
      <primitive object={meshData.mesh} />
    </group>
  );
});

export default VoxelText;

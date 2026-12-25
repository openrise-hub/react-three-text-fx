import { useFrame, useLoader, useThree } from "@react-three/fiber";
import { forwardRef, useEffect, useImperativeHandle, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { FontLoader } from "three/examples/jsm/loaders/FontLoader.js";
import { buildPinArtGrid, computePinDisplacement, type PinArtGrid } from "../geometry/pinart";
import { computeResponsiveScale, getTextKey } from "../geometry/text";
import { extractFontPolygons } from "../geometry/voxel";
import { usePrefersReducedMotion } from "../hooks/usePrefersReducedMotion";

export interface PinArtTextHandle {
  play: () => void;
  pause: () => void;
  press: () => void;
  reset: () => void;
  setProgress: (progress: number) => void;
}

export interface PinArtTextProps {
  text: string | string[];
  fontPath: string;
  color?: THREE.ColorRepresentation;
  backColor?: THREE.ColorRepresentation;
  fontSize?: number;
  curveSegments?: number;
  pinSpacing?: number;
  pushDepth?: number;
  waveSpeed?: number;
  speed?: number;
  animationProgress?: number;
  autoplay?: boolean;
  respectReducedMotion?: boolean;
}

type PinArtSceneData = {
  mesh: THREE.InstancedMesh<THREE.CylinderGeometry, THREE.MeshStandardMaterial>;
  backing: THREE.Mesh<THREE.BoxGeometry, THREE.MeshStandardMaterial>;
  grid: PinArtGrid;
};

const SCRATCH_OBJECT = new THREE.Object3D();
const SCRATCH_LOW = new THREE.Color();
const SCRATCH_HIGH = new THREE.Color();
const SCRATCH_COLOR = new THREE.Color();

export const PinArtText = forwardRef<PinArtTextHandle, PinArtTextProps>(function PinArtText(
  {
    text,
    fontPath,
    color = 0xffdb33,
    backColor = 0x27272a,
    fontSize = 68,
    curveSegments = 10,
    pinSpacing = 8,
    pushDepth = 28,
    waveSpeed = 1.5,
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
  const dataRef = useRef<PinArtSceneData | null>(null);
  const initialColorRef = useRef(color);

  const [sceneData, setSceneData] = useState<PinArtSceneData | null>(null);
  const textKey = getTextKey(text);
  const scale = useMemo(
    () => computeResponsiveScale(size.width, size.height),
    [size.height, size.width],
  );

  useEffect(() => {
    isPlayingRef.current = autoplay;
  }, [autoplay]);

  useEffect(() => {
    initialColorRef.current = color;
  }, [color]);

  useEffect(() => {
    const lines = textKey.split("\u0000");
    const polygons = extractFontPolygons(font, lines, fontSize, curveSegments);
    const safeSpacing = Math.max(4, pinSpacing);
    const grid = buildPinArtGrid(polygons, {
      pinSpacing: safeSpacing,
      padding: 18,
      maxPins: 2600,
    });

    const radius = Math.max(1.2, safeSpacing * 0.34);
    const pinLength = Math.max(20, pushDepth + 18);
    const geometry = new THREE.CylinderGeometry(radius, radius, pinLength, 10);
    geometry.rotateX(Math.PI * 0.5);

    const material = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.25,
      metalness: 0.78,
    });

    const mesh = new THREE.InstancedMesh(geometry, material, Math.max(1, grid.pins.length));
    mesh.count = grid.pins.length;
    mesh.frustumCulled = false;

    const backingGeo = new THREE.BoxGeometry(grid.width + 12, grid.height + 12, 6);
    const backingMat = new THREE.MeshStandardMaterial({
      color: 0x111115,
      roughness: 0.6,
      metalness: 0.4,
    });
    const backing = new THREE.Mesh(backingGeo, backingMat);
    backing.position.z = -pinLength * 0.5 + 2;

    SCRATCH_HIGH.set(initialColorRef.current);
    for (let i = 0; i < grid.pins.length; i += 1) {
      const pin = grid.pins[i];
      SCRATCH_OBJECT.position.set(pin.x, pin.y, pin.heightFactor * pushDepth * 0.5);
      SCRATCH_OBJECT.rotation.set(0, 0, 0);
      SCRATCH_OBJECT.scale.set(1, 1, 1);
      SCRATCH_OBJECT.updateMatrix();
      mesh.setMatrixAt(i, SCRATCH_OBJECT.matrix);
      mesh.setColorAt(i, SCRATCH_HIGH);
    }
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) {
      mesh.instanceColor.needsUpdate = true;
    }

    const created: PinArtSceneData = { mesh, backing, grid };
    dataRef.current = created;
    setSceneData(created);

    return () => {
      dataRef.current = null;
      geometry.dispose();
      material.dispose();
      backingGeo.dispose();
      backingMat.dispose();
    };
  }, [curveSegments, font, fontSize, pinSpacing, pushDepth, textKey]);

  useImperativeHandle(
    ref,
    () => ({
      play: () => {
        isPlayingRef.current = true;
      },
      pause: () => {
        isPlayingRef.current = false;
      },
      press: () => {
        elapsedRef.current = (Math.PI * 0.5) / Math.max(0.2, waveSpeed);
      },
      reset: () => {
        elapsedRef.current = 0;
      },
      setProgress: (progress: number) => {
        elapsedRef.current = THREE.MathUtils.clamp(progress, 0, 1) * Math.PI * 2;
      },
    }),
    [waveSpeed],
  );

  useFrame((_, delta) => {
    const current = dataRef.current;
    if (!current || current.grid.pins.length === 0) {
      return;
    }

    const isStatic = shouldReduceMotion && animationProgress === undefined;
    if (animationProgress !== undefined) {
      elapsedRef.current = THREE.MathUtils.clamp(animationProgress, 0, 1) * Math.PI * 2;
    } else if (!isStatic && isPlayingRef.current) {
      elapsedRef.current += delta * Math.max(0.05, speed);
    }

    SCRATCH_LOW.set(backColor);
    SCRATCH_HIGH.set(color);

    for (let i = 0; i < current.grid.pins.length; i += 1) {
      const pin = current.grid.pins[i];
      const disp = computePinDisplacement(pin, elapsedRef.current, pushDepth, waveSpeed, isStatic);
      SCRATCH_OBJECT.position.set(pin.x, pin.y, disp.z);
      SCRATCH_OBJECT.rotation.set(0, 0, 0);
      SCRATCH_OBJECT.scale.set(1, 1, 1);
      SCRATCH_OBJECT.updateMatrix();
      current.mesh.setMatrixAt(i, SCRATCH_OBJECT.matrix);
      SCRATCH_COLOR.copy(SCRATCH_LOW).lerp(SCRATCH_HIGH, disp.mix);
      current.mesh.setColorAt(i, SCRATCH_COLOR);
    }

    current.mesh.instanceMatrix.needsUpdate = true;
    if (current.mesh.instanceColor) {
      current.mesh.instanceColor.needsUpdate = true;
    }
  });

  if (!sceneData) {
    return null;
  }

  return (
    <group scale={scale}>
      <primitive object={sceneData.backing} />
      <primitive object={sceneData.mesh} />
    </group>
  );
});

export default PinArtText;

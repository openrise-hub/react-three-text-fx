import { useFrame, useThree } from "@react-three/fiber";
import { forwardRef, useEffect, useImperativeHandle, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import {
  type LedMarqueeBitmap,
  rasterizeMarqueeBitmap,
  sampleLedGridFrame,
} from "../geometry/ledmatrix";
import { computeResponsiveScale, getTextKey } from "../geometry/text";
import { usePrefersReducedMotion } from "../hooks/usePrefersReducedMotion";

export interface LedMatrixTextHandle {
  play: () => void;
  pause: () => void;
  reset: () => void;
  setProgress: (progress: number) => void;
}

export interface LedMatrixTextProps {
  text: string | string[];
  color?: THREE.ColorRepresentation;
  offColor?: THREE.ColorRepresentation;
  cols?: number;
  rows?: number;
  ledSpacing?: number;
  scrollSpeed?: number;
  speed?: number;
  animationProgress?: number;
  autoplay?: boolean;
  respectReducedMotion?: boolean;
}

type LedSceneData = {
  bitmap: LedMarqueeBitmap;
  cols: number;
  rows: number;
  backingGeometry: THREE.BoxGeometry;
  backingMaterial: THREE.MeshStandardMaterial;
  ledMesh: THREE.InstancedMesh<THREE.SphereGeometry, THREE.MeshStandardMaterial>;
};

const SCRATCH_OBJECT = new THREE.Object3D();
const SCRATCH_ON = new THREE.Color();
const SCRATCH_OFF = new THREE.Color();
const SCRATCH_COLOR = new THREE.Color();

export const LedMatrixText = forwardRef<LedMatrixTextHandle, LedMatrixTextProps>(
  function LedMatrixText(
    {
      text,
      color = 0xffdb33,
      offColor = 0x18181f,
      cols = 36,
      rows = 9,
      ledSpacing = 10,
      scrollSpeed = 6,
      speed = 1,
      animationProgress,
      autoplay = true,
      respectReducedMotion = true,
    },
    ref,
  ) {
    const { size } = useThree();
    const prefersReducedMotion = usePrefersReducedMotion();
    const shouldReduceMotion = respectReducedMotion && prefersReducedMotion;

    const isPlayingRef = useRef(autoplay);
    const elapsedRef = useRef(0);
    const dataRef = useRef<LedSceneData | null>(null);
    const colorsRef = useRef({ color, offColor });

    const [sceneData, setSceneData] = useState<LedSceneData | null>(null);
    const textKey = getTextKey(text);
    const scale = useMemo(
      () => computeResponsiveScale(size.width, size.height),
      [size.height, size.width],
    );

    useEffect(() => {
      isPlayingRef.current = autoplay;
    }, [autoplay]);

    useEffect(() => {
      colorsRef.current = { color, offColor };
    }, [color, offColor]);

    useEffect(() => {
      const safeCols = Math.max(12, Math.min(72, Math.round(cols)));
      const safeRows = Math.max(7, Math.min(19, Math.round(rows)));
      const safeSpacing = Math.max(5, Math.min(20, ledSpacing));
      const label = textKey.split("\u0000").join(" ");
      const bitmap = rasterizeMarqueeBitmap(label);

      const boardW = safeCols * safeSpacing + safeSpacing * 2.2;
      const boardH = safeRows * safeSpacing + safeSpacing * 2.2;
      const boardD = Math.max(14, safeSpacing * 1.6);

      const backingGeometry = new THREE.BoxGeometry(boardW, boardH, boardD);
      const backingMaterial = new THREE.MeshStandardMaterial({
        color: 0x0b0b10,
        roughness: 0.78,
        metalness: 0.25,
      });

      const ledRadius = safeSpacing * 0.34;
      const ledGeometry = new THREE.SphereGeometry(ledRadius, 10, 8);
      const ledMaterial = new THREE.MeshStandardMaterial({
        color: 0xffffff,
        roughness: 0.24,
        metalness: 0.08,
        emissive: new THREE.Color(0x111116),
        emissiveIntensity: 0.65,
      });

      const count = safeCols * safeRows;
      const ledMesh = new THREE.InstancedMesh(ledGeometry, ledMaterial, count);
      ledMesh.frustumCulled = false;

      const xOffset = (safeCols - 1) * safeSpacing * 0.5;
      const yOffset = (safeRows - 1) * safeSpacing * 0.5;
      const frontZ = boardD * 0.5 + ledRadius * 0.15;

      SCRATCH_OFF.set(colorsRef.current.offColor);
      let index = 0;
      for (let vy = 0; vy < safeRows; vy += 1) {
        const y = yOffset - vy * safeSpacing;
        for (let vx = 0; vx < safeCols; vx += 1) {
          const x = vx * safeSpacing - xOffset;
          SCRATCH_OBJECT.position.set(x, y, frontZ);
          SCRATCH_OBJECT.scale.set(1, 1, 0.68);
          SCRATCH_OBJECT.updateMatrix();
          ledMesh.setMatrixAt(index, SCRATCH_OBJECT.matrix);
          ledMesh.setColorAt(index, SCRATCH_OFF);
          index += 1;
        }
      }
      ledMesh.instanceMatrix.needsUpdate = true;
      if (ledMesh.instanceColor) {
        ledMesh.instanceColor.needsUpdate = true;
      }

      const created: LedSceneData = {
        bitmap,
        cols: safeCols,
        rows: safeRows,
        backingGeometry,
        backingMaterial,
        ledMesh,
      };
      dataRef.current = created;
      setSceneData(created);

      return () => {
        dataRef.current = null;
        backingGeometry.dispose();
        backingMaterial.dispose();
        ledGeometry.dispose();
        ledMaterial.dispose();
      };
    }, [cols, ledSpacing, rows, textKey]);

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
          const current = dataRef.current;
          const totalCols = current ? current.bitmap.cols : 24;
          const rate = Math.max(0.5, scrollSpeed);
          elapsedRef.current = (THREE.MathUtils.clamp(progress, 0, 1) * totalCols) / rate;
        },
      }),
      [scrollSpeed],
    );

    useFrame((_, delta) => {
      const current = dataRef.current;
      if (!current) {
        return;
      }

      const isStatic = shouldReduceMotion && animationProgress === undefined;
      let scrollCol = 0;
      let flickerPhase = 0;

      if (animationProgress !== undefined) {
        scrollCol = THREE.MathUtils.clamp(animationProgress, 0, 1) * current.bitmap.cols;
        flickerPhase = animationProgress * Math.PI * 4;
      } else if (isStatic) {
        scrollCol = Math.floor((current.bitmap.cols - current.cols) * 0.5);
      } else {
        if (isPlayingRef.current) {
          elapsedRef.current += delta * Math.max(0.05, speed);
        }
        scrollCol = elapsedRef.current * Math.max(0.5, scrollSpeed);
        flickerPhase = elapsedRef.current * 8;
      }

      const frame = sampleLedGridFrame(current.bitmap, current.cols, current.rows, scrollCol);
      SCRATCH_ON.set(colorsRef.current.color);
      SCRATCH_OFF.set(colorsRef.current.offColor);

      const count = current.cols * current.rows;
      for (let i = 0; i < count; i += 1) {
        const lit = frame[i];
        if (lit > 0.5) {
          const rowIndex = Math.floor(i / current.cols);
          const scan = isStatic ? 1 : 0.9 + 0.1 * Math.sin(flickerPhase + rowIndex * 0.9);
          SCRATCH_COLOR.copy(SCRATCH_ON).multiplyScalar(scan);
        } else {
          SCRATCH_COLOR.copy(SCRATCH_OFF);
        }
        current.ledMesh.setColorAt(i, SCRATCH_COLOR);
      }
      if (current.ledMesh.instanceColor) {
        current.ledMesh.instanceColor.needsUpdate = true;
      }
    });

    if (!sceneData) {
      return null;
    }

    return (
      <group scale={scale}>
        <mesh geometry={sceneData.backingGeometry} material={sceneData.backingMaterial} />
        <primitive object={sceneData.ledMesh} />
      </group>
    );
  },
);

export default LedMatrixText;

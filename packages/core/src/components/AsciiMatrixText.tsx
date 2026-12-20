import { useFrame, useLoader, useThree } from "@react-three/fiber";
import { forwardRef, useEffect, useImperativeHandle, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { FontLoader } from "three/examples/jsm/loaders/FontLoader.js";
import {
  type AsciiCell,
  computeAsciiCellState,
  createAsciiAtlasTexture,
  DEFAULT_ASCII_CHARSET,
  sampleAsciiCells,
} from "../geometry/ascii";
import { computeResponsiveScale, getTextKey } from "../geometry/text";
import { extractFontPolygons } from "../geometry/voxel";
import { usePrefersReducedMotion } from "../hooks/usePrefersReducedMotion";
import { createAsciiInstancedMaterial } from "../shaders/ascii";

export interface AsciiMatrixTextHandle {
  play: () => void;
  pause: () => void;
  reset: () => void;
  setProgress: (progress: number) => void;
}

export interface AsciiMatrixTextProps {
  text: string | string[];
  fontPath: string;
  color?: THREE.ColorRepresentation;
  fontSize?: number;
  curveSegments?: number;
  cellSize?: number;
  rainSpeed?: number;
  charset?: string;
  speed?: number;
  animationProgress?: number;
  autoplay?: boolean;
  respectReducedMotion?: boolean;
}

type AsciiSceneData = {
  mesh: THREE.InstancedMesh<THREE.PlaneGeometry, THREE.ShaderMaterial>;
  cells: AsciiCell[];
  charAttr: THREE.InstancedBufferAttribute;
  brightnessAttr: THREE.InstancedBufferAttribute;
  charsetLength: number;
};

const SCRATCH_OBJECT = new THREE.Object3D();

export const AsciiMatrixText = forwardRef<AsciiMatrixTextHandle, AsciiMatrixTextProps>(
  function AsciiMatrixText(
    {
      text,
      fontPath,
      color = 0x4ade80,
      fontSize = 72,
      curveSegments = 10,
      cellSize = 8,
      rainSpeed = 2.2,
      charset = DEFAULT_ASCII_CHARSET,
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
    const sceneRef = useRef<AsciiSceneData | null>(null);
    const initialColorRef = useRef(color);

    const [sceneData, setSceneData] = useState<AsciiSceneData | null>(null);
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
      const safeCellSize = Math.max(3, cellSize);
      const cells = sampleAsciiCells(polygons, {
        cellSize: safeCellSize,
        maxCells: 3200,
      });

      const chars = Array.from(charset.trim() || DEFAULT_ASCII_CHARSET).slice(0, 16);
      const atlasTexture = createAsciiAtlasTexture(chars.join(""));
      const geometry = new THREE.PlaneGeometry(safeCellSize * 0.94, safeCellSize * 0.94);

      const count = Math.max(1, cells.length);
      const charIndices = new Float32Array(count);
      const brightnesses = new Float32Array(count);
      const charAttr = new THREE.InstancedBufferAttribute(charIndices, 1);
      const brightnessAttr = new THREE.InstancedBufferAttribute(brightnesses, 1);
      geometry.setAttribute("aCharIndex", charAttr);
      geometry.setAttribute("aBrightness", brightnessAttr);

      const material = createAsciiInstancedMaterial({
        atlasTexture,
        atlasCols: chars.length,
        color: initialColorRef.current,
      });

      const mesh = new THREE.InstancedMesh(geometry, material, count);
      mesh.count = cells.length;
      mesh.frustumCulled = false;

      for (let i = 0; i < cells.length; i += 1) {
        const cell = cells[i];
        SCRATCH_OBJECT.position.set(cell.x, cell.y, 0);
        SCRATCH_OBJECT.rotation.set(0, 0, 0);
        SCRATCH_OBJECT.scale.set(1, 1, 1);
        SCRATCH_OBJECT.updateMatrix();
        mesh.setMatrixAt(i, SCRATCH_OBJECT.matrix);
        const state = computeAsciiCellState(cell, 0, 1, chars.length, false);
        charIndices[i] = state.charIndex;
        brightnesses[i] = state.brightness;
      }
      mesh.instanceMatrix.needsUpdate = true;
      charAttr.needsUpdate = true;
      brightnessAttr.needsUpdate = true;

      const created: AsciiSceneData = {
        mesh,
        cells,
        charAttr,
        brightnessAttr,
        charsetLength: chars.length,
      };
      sceneRef.current = created;
      setSceneData(created);

      return () => {
        sceneRef.current = null;
        geometry.dispose();
        atlasTexture?.dispose();
        material.dispose();
      };
    }, [cellSize, charset, curveSegments, font, fontSize, textKey]);

    useEffect(() => {
      if (!sceneData) {
        return;
      }
      sceneData.mesh.material.uniforms.uColor.value.set(color);
    }, [color, sceneData]);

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
      const current = sceneRef.current;
      if (!current || current.cells.length === 0) {
        return;
      }

      const isStatic = shouldReduceMotion && animationProgress === undefined;
      if (animationProgress !== undefined) {
        elapsedRef.current = THREE.MathUtils.clamp(animationProgress, 0, 1) * Math.PI * 2;
      } else if (!isStatic && isPlayingRef.current) {
        elapsedRef.current += delta * Math.max(0.05, speed);
      }

      const charArray = current.charAttr.array as Float32Array;
      const brightArray = current.brightnessAttr.array as Float32Array;
      const activeTime = isStatic ? 0 : elapsedRef.current;

      for (let i = 0; i < current.cells.length; i += 1) {
        const state = computeAsciiCellState(
          current.cells[i],
          activeTime,
          rainSpeed,
          current.charsetLength,
          isStatic,
        );
        charArray[i] = state.charIndex;
        brightArray[i] = state.brightness;
      }

      current.charAttr.needsUpdate = true;
      current.brightnessAttr.needsUpdate = true;
    });

    if (!sceneData) {
      return null;
    }

    return (
      <group scale={scale}>
        <primitive object={sceneData.mesh} />
      </group>
    );
  },
);

export default AsciiMatrixText;

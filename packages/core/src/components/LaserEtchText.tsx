import { useFrame, useLoader, useThree } from "@react-three/fiber";
import { forwardRef, useEffect, useImperativeHandle, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { FontLoader } from "three/examples/jsm/loaders/FontLoader.js";
import {
  buildLaserContourSegments,
  computeLaserHeadPosition,
  type LaserSegmentRecord,
} from "../geometry/laser";
import { extractFontStrokePaths } from "../geometry/stroke";
import { computeResponsiveScale, getTextKey } from "../geometry/text";
import { usePrefersReducedMotion } from "../hooks/usePrefersReducedMotion";
import { createLaserTrailMaterial } from "../shaders/laser";

export interface LaserEtchTextHandle {
  play: () => void;
  pause: () => void;
  restart: () => void;
  setProgress: (progress: number) => void;
}

export interface LaserEtchTextProps {
  text: string | string[];
  fontPath: string;
  color?: THREE.ColorRepresentation;
  hotColor?: THREE.ColorRepresentation;
  fontSize?: number;
  curveSegments?: number;
  etchDuration?: number;
  speed?: number;
  animationProgress?: number;
  autoplay?: boolean;
  respectReducedMotion?: boolean;
}

type LaserSceneData = {
  contours: THREE.LineSegments<THREE.BufferGeometry, THREE.ShaderMaterial>;
  beam: THREE.Line<THREE.BufferGeometry, THREE.LineBasicMaterial>;
  spark: THREE.Mesh<THREE.SphereGeometry, THREE.MeshBasicMaterial>;
  segments: LaserSegmentRecord[];
  material: THREE.ShaderMaterial;
  beamMaterial: THREE.LineBasicMaterial;
  sparkMaterial: THREE.MeshBasicMaterial;
};

export const LaserEtchText = forwardRef<LaserEtchTextHandle, LaserEtchTextProps>(
  function LaserEtchText(
    {
      text,
      fontPath,
      color = 0xfb7185,
      hotColor = 0xfff7ed,
      fontSize = 68,
      curveSegments = 10,
      etchDuration = 3.2,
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
    const sceneRef = useRef<LaserSceneData | null>(null);
    const initialColorsRef = useRef({ color, hotColor });

    const [sceneData, setSceneData] = useState<LaserSceneData | null>(null);
    const textKey = getTextKey(text);
    const scale = useMemo(
      () => computeResponsiveScale(size.width, size.height),
      [size.height, size.width],
    );

    useEffect(() => {
      isPlayingRef.current = autoplay;
    }, [autoplay]);

    useEffect(() => {
      initialColorsRef.current = { color, hotColor };
    }, [color, hotColor]);

    useEffect(() => {
      const lines = textKey.split("\u0000");
      const paths = extractFontStrokePaths(font, lines, fontSize, curveSegments);
      const table = buildLaserContourSegments(paths);
      const material = createLaserTrailMaterial(initialColorsRef.current);
      const contours = new THREE.LineSegments(table.geometry, material);

      const beamGeo = new THREE.BufferGeometry();
      beamGeo.setAttribute(
        "position",
        new THREE.BufferAttribute(new Float32Array([0, 180, 140, 0, 0, 0]), 3),
      );
      const beamMaterial = new THREE.LineBasicMaterial({
        color: new THREE.Color(initialColorsRef.current.color),
        transparent: true,
        opacity: 0.72,
        blending: THREE.AdditiveBlending,
      });
      const beam = new THREE.Line(beamGeo, beamMaterial);

      const sparkGeo = new THREE.SphereGeometry(3.5, 10, 10);
      const sparkMaterial = new THREE.MeshBasicMaterial({
        color: new THREE.Color(initialColorsRef.current.hotColor),
      });
      const spark = new THREE.Mesh(sparkGeo, sparkMaterial);

      elapsedRef.current = 0;
      const created: LaserSceneData = {
        contours,
        beam,
        spark,
        segments: table.segments,
        material,
        beamMaterial,
        sparkMaterial,
      };
      sceneRef.current = created;
      setSceneData(created);

      return () => {
        sceneRef.current = null;
        table.geometry.dispose();
        beamGeo.dispose();
        sparkGeo.dispose();
        material.dispose();
        beamMaterial.dispose();
        sparkMaterial.dispose();
      };
    }, [curveSegments, font, fontSize, textKey]);

    useEffect(() => {
      if (!sceneData) {
        return;
      }
      sceneData.material.uniforms.uColor.value.set(color);
      sceneData.material.uniforms.uHotColor.value.set(hotColor);
      sceneData.beamMaterial.color.set(color);
      sceneData.sparkMaterial.color.set(hotColor);
    }, [color, hotColor, sceneData]);

    useImperativeHandle(
      ref,
      () => ({
        play: () => {
          isPlayingRef.current = true;
        },
        pause: () => {
          isPlayingRef.current = false;
        },
        restart: () => {
          elapsedRef.current = 0;
        },
        setProgress: (progress: number) => {
          elapsedRef.current = THREE.MathUtils.clamp(progress, 0, 1) * Math.max(0.5, etchDuration);
        },
      }),
      [etchDuration],
    );

    useFrame((_, delta) => {
      const current = sceneRef.current;
      if (!current) {
        return;
      }

      const isStatic = shouldReduceMotion && animationProgress === undefined;
      if (isStatic) {
        current.material.uniforms.uReducedMotion.value = 1;
        current.material.uniforms.uHeadProgress.value = 1;
        current.beam.visible = false;
        current.spark.visible = false;
        return;
      }

      current.material.uniforms.uReducedMotion.value = 0;
      const safeDur = Math.max(0.5, etchDuration);
      let head = 1;
      if (animationProgress !== undefined) {
        head = THREE.MathUtils.clamp(animationProgress, 0, 1);
      } else {
        if (isPlayingRef.current) {
          elapsedRef.current += delta * Math.max(0.05, speed);
        }
        const cycle = (elapsedRef.current % (safeDur + 1.2)) / safeDur;
        head = Math.min(1, cycle);
      }

      current.material.uniforms.uHeadProgress.value = head;
      const active = head < 0.995;
      current.beam.visible = active;
      current.spark.visible = active;

      if (active) {
        const [hx, hy, hz] = computeLaserHeadPosition(current.segments, head);
        const beamPos = current.beam.geometry.getAttribute("position") as THREE.BufferAttribute;
        beamPos.setXYZ(1, hx, hy, hz);
        beamPos.needsUpdate = true;
        current.spark.position.set(hx, hy, hz);
      }
    });

    if (!sceneData) {
      return null;
    }

    return (
      <group scale={scale}>
        <primitive object={sceneData.contours} />
        <primitive object={sceneData.beam} />
        <primitive object={sceneData.spark} />
      </group>
    );
  },
);

export default LaserEtchText;

import { useFrame, useLoader, useThree } from "@react-three/fiber";
import { forwardRef, useEffect, useImperativeHandle, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { TextGeometry } from "three/examples/jsm/geometries/TextGeometry.js";
import { FontLoader } from "three/examples/jsm/loaders/FontLoader.js";
import {
  buildConstellationLinkPairs,
  type ConstellationNode,
  computeConstellationFrame,
  sampleConstellationNodes,
} from "../geometry/constellation";
import { centerGeometry, computeResponsiveScale, getTextKey } from "../geometry/text";
import { usePrefersReducedMotion } from "../hooks/usePrefersReducedMotion";
import {
  createConstellationLineMaterial,
  createConstellationPointMaterial,
} from "../shaders/constellation";

export interface ConstellationTextHandle {
  play: () => void;
  pause: () => void;
  reset: () => void;
  setProgress: (progress: number) => void;
}

export interface ConstellationTextProps {
  text: string | string[];
  fontPath: string;
  color?: THREE.ColorRepresentation;
  nodeColor?: THREE.ColorRepresentation;
  fontSize?: number;
  depth?: number;
  curveSegments?: number;
  bevelSize?: number;
  bevelThickness?: number;
  nodeCount?: number;
  linkDistance?: number;
  driftAmplitude?: number;
  pointSize?: number;
  speed?: number;
  animationProgress?: number;
  autoplay?: boolean;
  respectReducedMotion?: boolean;
}

type ConstellationSceneData = {
  points: THREE.Points<THREE.BufferGeometry, THREE.ShaderMaterial>;
  lines: THREE.LineSegments<THREE.BufferGeometry, THREE.LineBasicMaterial>;
  nodes: ConstellationNode[];
  pairs: Uint16Array;
  pointPositions: Float32Array;
  linePositions: Float32Array;
};

export const ConstellationText = forwardRef<ConstellationTextHandle, ConstellationTextProps>(
  function ConstellationText(
    {
      text,
      fontPath,
      color = 0x60a5fa,
      nodeColor = 0xffffff,
      fontSize = 68,
      depth = 14,
      curveSegments = 12,
      bevelSize = 1.2,
      bevelThickness = 1.2,
      nodeCount = 280,
      linkDistance = 26,
      driftAmplitude = 5,
      pointSize = 4.5,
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
    const sceneRef = useRef<ConstellationSceneData | null>(null);
    const initialOptionsRef = useRef({ color, nodeColor, pointSize });

    const [sceneData, setSceneData] = useState<ConstellationSceneData | null>(null);
    const textKey = getTextKey(text);
    const scale = useMemo(
      () => computeResponsiveScale(size.width, size.height),
      [size.height, size.width],
    );

    useEffect(() => {
      isPlayingRef.current = autoplay;
    }, [autoplay]);

    useEffect(() => {
      initialOptionsRef.current = { color, nodeColor, pointSize };
    }, [color, nodeColor, pointSize]);

    useEffect(() => {
      const displayLine = textKey.split("\u0000").join(" ").trim() || "TEXT FX";
      const textGeo = new TextGeometry(displayLine, {
        font,
        size: fontSize,
        depth,
        curveSegments,
        bevelEnabled: true,
        bevelSize,
        bevelThickness,
      });
      centerGeometry(textGeo);
      const nodes = sampleConstellationNodes(textGeo, nodeCount);
      textGeo.dispose();

      const pairs = buildConstellationLinkPairs(nodes, linkDistance, 1400);
      const pointPositions = new Float32Array(nodes.length * 3);
      const linePositions = new Float32Array(pairs.length * 3);
      computeConstellationFrame(nodes, pairs, 0, 0, true, pointPositions, linePositions);

      const pointGeo = new THREE.BufferGeometry();
      pointGeo.setAttribute("position", new THREE.BufferAttribute(pointPositions, 3));

      const lineGeo = new THREE.BufferGeometry();
      lineGeo.setAttribute("position", new THREE.BufferAttribute(linePositions, 3));

      const initial = initialOptionsRef.current;
      const pointMat = createConstellationPointMaterial({
        nodeColor: initial.nodeColor,
        pointSize: initial.pointSize,
      });
      pointMat.uniforms.uPixelRatio.value = gl.getPixelRatio();

      const lineMat = createConstellationLineMaterial({
        color: initial.color,
        opacity: 0.45,
      });

      const points = new THREE.Points(pointGeo, pointMat);
      const lines = new THREE.LineSegments(lineGeo, lineMat);
      points.frustumCulled = false;
      lines.frustumCulled = false;

      const created: ConstellationSceneData = {
        points,
        lines,
        nodes,
        pairs,
        pointPositions,
        linePositions,
      };
      sceneRef.current = created;
      setSceneData(created);

      return () => {
        sceneRef.current = null;
        pointGeo.dispose();
        lineGeo.dispose();
        pointMat.dispose();
        lineMat.dispose();
      };
    }, [
      bevelSize,
      bevelThickness,
      curveSegments,
      depth,
      font,
      fontSize,
      gl,
      linkDistance,
      nodeCount,
      textKey,
    ]);

    useEffect(() => {
      if (!sceneData) {
        return;
      }
      sceneData.lines.material.color.set(color);
      sceneData.points.material.uniforms.uColor.value.set(nodeColor);
      sceneData.points.material.uniforms.uPointSize.value = pointSize;
    }, [color, nodeColor, pointSize, sceneData]);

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
      if (!current) {
        return;
      }

      const isStatic = shouldReduceMotion && animationProgress === undefined;
      if (animationProgress !== undefined) {
        elapsedRef.current = THREE.MathUtils.clamp(animationProgress, 0, 1) * Math.PI * 2;
      } else if (!isStatic && isPlayingRef.current) {
        elapsedRef.current += delta * Math.max(0.05, speed);
      }

      computeConstellationFrame(
        current.nodes,
        current.pairs,
        isStatic ? 0 : elapsedRef.current,
        driftAmplitude,
        isStatic,
        current.pointPositions,
        current.linePositions,
      );

      (current.points.geometry.getAttribute("position") as THREE.BufferAttribute).needsUpdate =
        true;
      (current.lines.geometry.getAttribute("position") as THREE.BufferAttribute).needsUpdate = true;
    });

    if (!sceneData) {
      return null;
    }

    return (
      <group scale={scale}>
        <primitive object={sceneData.lines} />
        <primitive object={sceneData.points} />
      </group>
    );
  },
);

export default ConstellationText;

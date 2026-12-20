import { useFrame, useLoader, useThree } from "@react-three/fiber";
import { forwardRef, useEffect, useImperativeHandle, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { TextGeometry } from "three/examples/jsm/geometries/TextGeometry.js";
import { FontLoader } from "three/examples/jsm/loaders/FontLoader.js";
import { computeGlyphLinePositions, type MeasuredGlyph } from "../geometry/magnetic";
import { computePendulumPose } from "../geometry/pendulum";
import { centerGeometry, computeResponsiveScale, getTextKey } from "../geometry/text";
import { usePrefersReducedMotion } from "../hooks/usePrefersReducedMotion";

export interface PendulumSwingTextHandle {
  play: () => void;
  pause: () => void;
  reset: () => void;
  setProgress: (progress: number) => void;
}

export interface PendulumSwingTextProps {
  text: string | string[];
  fontPath: string;
  color?: THREE.ColorRepresentation;
  rodColor?: THREE.ColorRepresentation;
  fontSize?: number;
  depth?: number;
  curveSegments?: number;
  bevelSize?: number;
  bevelThickness?: number;
  letterSpacing?: number;
  rodLength?: number;
  swingAmplitude?: number;
  speed?: number;
  animationProgress?: number;
  autoplay?: boolean;
  respectReducedMotion?: boolean;
}

type PendulumEntry = {
  pivot: THREE.Group;
  index: number;
};

type PendulumSceneData = {
  entries: PendulumEntry[];
  barMesh: THREE.Mesh<THREE.BoxGeometry, THREE.MeshPhongMaterial>;
  geometries: THREE.BufferGeometry[];
  textMaterial: THREE.MeshPhongMaterial;
  rodMaterial: THREE.MeshPhongMaterial;
};

export const PendulumSwingText = forwardRef<PendulumSwingTextHandle, PendulumSwingTextProps>(
  function PendulumSwingText(
    {
      text,
      fontPath,
      color = 0xffdb33,
      rodColor = 0x71717a,
      fontSize = 60,
      depth = 16,
      curveSegments = 14,
      bevelSize = 1.6,
      bevelThickness = 1.6,
      letterSpacing = 8,
      rodLength = 88,
      swingAmplitude = 0.34,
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
    const sceneRef = useRef<PendulumSceneData | null>(null);
    const initialColorsRef = useRef({ color, rodColor });

    const [sceneData, setSceneData] = useState<PendulumSceneData | null>(null);
    const textKey = getTextKey(text);
    const scale = useMemo(
      () => computeResponsiveScale(size.width, size.height),
      [size.height, size.width],
    );

    useEffect(() => {
      isPlayingRef.current = autoplay;
    }, [autoplay]);

    useEffect(() => {
      initialColorsRef.current = { color, rodColor };
    }, [color, rodColor]);

    useEffect(() => {
      const displayLine = textKey.split("\u0000").join(" ").trim() || "SWING";
      const geometries: THREE.BufferGeometry[] = [];
      const measuredRow: MeasuredGlyph[] = [];
      const spaceWidth = fontSize * 0.36;

      for (const char of Array.from(displayLine)) {
        if (char.trim().length === 0) {
          measuredRow.push({ char, width: spaceWidth });
          continue;
        }
        const geo = new TextGeometry(char, {
          font,
          size: fontSize,
          depth,
          curveSegments,
          bevelEnabled: true,
          bevelSize,
          bevelThickness,
        });
        centerGeometry(geo);
        geo.computeBoundingBox();
        const w = geo.boundingBox ? geo.boundingBox.max.x - geo.boundingBox.min.x : fontSize * 0.55;
        geometries.push(geo);
        measuredRow.push({ char, width: w });
      }

      const positioned = computeGlyphLinePositions([measuredRow], { fontSize, letterSpacing });
      const textMaterial = new THREE.MeshPhongMaterial({
        color: new THREE.Color(initialColorsRef.current.color),
        specular: 0xffffff,
        shininess: 52,
      });
      const rodMaterial = new THREE.MeshPhongMaterial({
        color: new THREE.Color(initialColorsRef.current.rodColor),
        specular: 0xffffff,
        shininess: 80,
      });

      const rodGeo = new THREE.CylinderGeometry(1.1, 1.1, rodLength, 8);
      rodGeo.translate(0, -rodLength * 0.5, 0);
      geometries.push(rodGeo);

      const entries: PendulumEntry[] = [];
      let minX = Number.POSITIVE_INFINITY;
      let maxX = Number.NEGATIVE_INFINITY;
      for (let i = 0; i < positioned.length; i += 1) {
        const item = positioned[i];
        const geo = geometries[i];
        if (!geo) {
          continue;
        }
        minX = Math.min(minX, item.baseX - 22);
        maxX = Math.max(maxX, item.baseX + 22);
        const pivot = new THREE.Group();
        pivot.position.set(item.baseX, rodLength * 0.55, 0);

        const rodMesh = new THREE.Mesh(rodGeo, rodMaterial);
        const letterMesh = new THREE.Mesh(geo, textMaterial);
        letterMesh.position.set(0, -rodLength, 0);
        pivot.add(rodMesh, letterMesh);
        entries.push({ pivot, index: i });
      }

      const barWidth = Number.isFinite(minX) ? Math.max(200, maxX - minX + 40) : 260;
      const barGeo = new THREE.BoxGeometry(barWidth, 5, 5);
      geometries.push(barGeo);
      const barMesh = new THREE.Mesh(barGeo, rodMaterial);
      barMesh.position.set(0, rodLength * 0.55, 0);

      const created: PendulumSceneData = {
        entries,
        barMesh,
        geometries,
        textMaterial,
        rodMaterial,
      };
      sceneRef.current = created;
      setSceneData(created);

      return () => {
        sceneRef.current = null;
        for (const geo of geometries) {
          geo.dispose();
        }
        textMaterial.dispose();
        rodMaterial.dispose();
      };
    }, [
      bevelSize,
      bevelThickness,
      curveSegments,
      depth,
      font,
      fontSize,
      letterSpacing,
      rodLength,
      textKey,
    ]);

    useEffect(() => {
      if (!sceneData) {
        return;
      }
      sceneData.textMaterial.color.set(color);
      sceneData.rodMaterial.color.set(rodColor);
    }, [color, rodColor, sceneData]);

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

      const total = current.entries.length;
      for (let i = 0; i < total; i += 1) {
        const entry = current.entries[i];
        const pose = computePendulumPose(
          i,
          total,
          isStatic ? 0 : elapsedRef.current,
          rodLength,
          swingAmplitude,
          isStatic,
        );
        entry.pivot.rotation.z = pose.angle;
      }
    });

    if (!sceneData) {
      return null;
    }

    return (
      <group scale={scale}>
        <primitive object={sceneData.barMesh} />
        {sceneData.entries.map((entry) => (
          <primitive key={`${textKey}-pend-${entry.index}`} object={entry.pivot} />
        ))}
      </group>
    );
  },
);

export default PendulumSwingText;

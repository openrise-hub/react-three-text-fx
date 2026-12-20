import { useFrame, useLoader, useThree } from "@react-three/fiber";
import { forwardRef, useEffect, useImperativeHandle, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { TextGeometry } from "three/examples/jsm/geometries/TextGeometry.js";
import { FontLoader } from "three/examples/jsm/loaders/FontLoader.js";
import { computeGlyphLinePositions, type MeasuredGlyph } from "../geometry/magnetic";
import { computeOrigamiFoldAngle } from "../geometry/origami";
import { centerGeometry, computeResponsiveScale, getTextKey } from "../geometry/text";
import { usePrefersReducedMotion } from "../hooks/usePrefersReducedMotion";

export interface OrigamiFoldTextHandle {
  play: () => void;
  pause: () => void;
  reset: () => void;
  setProgress: (progress: number) => void;
}

export interface OrigamiFoldTextProps {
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
  letterSpacing?: number;
  foldStrength?: number;
  speed?: number;
  animationProgress?: number;
  autoplay?: boolean;
  respectReducedMotion?: boolean;
}

type OrigamiEntry = {
  pivot: THREE.Group;
  index: number;
};

type OrigamiSceneData = {
  entries: OrigamiEntry[];
  geometries: THREE.BufferGeometry[];
  material: THREE.MeshPhongMaterial;
};

export const OrigamiFoldText = forwardRef<OrigamiFoldTextHandle, OrigamiFoldTextProps>(
  function OrigamiFoldText(
    {
      text,
      fontPath,
      color = 0xf4f4f0,
      specular = 0xffdb33,
      shininess = 28,
      fontSize = 64,
      depth = 10,
      curveSegments = 12,
      bevelSize = 1.2,
      bevelThickness = 1.2,
      letterSpacing = 6,
      foldStrength = 1,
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
    const sceneRef = useRef<OrigamiSceneData | null>(null);
    const initialAppearanceRef = useRef({ color, specular, shininess });

    const [sceneData, setSceneData] = useState<OrigamiSceneData | null>(null);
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
      const geometries: THREE.BufferGeometry[] = [];
      const measuredLines: MeasuredGlyph[][] = [];
      const widths: number[] = [];
      const spaceWidth = fontSize * 0.36;

      for (const lineText of lines) {
        const measuredRow: MeasuredGlyph[] = [];
        for (const char of Array.from(lineText)) {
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
          const w = geo.boundingBox
            ? geo.boundingBox.max.x - geo.boundingBox.min.x
            : fontSize * 0.55;
          geometries.push(geo);
          widths.push(w);
          measuredRow.push({ char, width: w });
        }
        measuredLines.push(measuredRow);
      }

      const positioned = computeGlyphLinePositions(measuredLines, { fontSize, letterSpacing });
      const initial = initialAppearanceRef.current;
      const material = new THREE.MeshPhongMaterial({
        color: new THREE.Color(initial.color),
        specular: new THREE.Color(initial.specular),
        shininess: initial.shininess,
        flatShading: true,
      });

      const entries: OrigamiEntry[] = [];
      for (let i = 0; i < positioned.length; i += 1) {
        const item = positioned[i];
        const geo = geometries[i];
        if (!geo) {
          continue;
        }
        const halfW = (widths[i] ?? 20) * 0.5;
        const pivot = new THREE.Group();
        pivot.position.set(item.baseX - halfW, item.baseY, 0);
        const mesh = new THREE.Mesh(geo, material);
        mesh.position.set(halfW, 0, 0);
        pivot.add(mesh);
        entries.push({ pivot, index: i });
      }

      const created: OrigamiSceneData = { entries, geometries, material };
      sceneRef.current = created;
      setSceneData(created);

      return () => {
        sceneRef.current = null;
        for (const geo of geometries) {
          geo.dispose();
        }
        material.dispose();
      };
    }, [bevelSize, bevelThickness, curveSegments, depth, font, fontSize, letterSpacing, textKey]);

    useEffect(() => {
      if (!sceneData) {
        return;
      }
      sceneData.material.color.set(color);
      sceneData.material.specular.set(specular);
      sceneData.material.shininess = shininess;
    }, [color, sceneData, shininess, specular]);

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
      if (!current || current.entries.length === 0) {
        return;
      }

      const isStatic = shouldReduceMotion && animationProgress === undefined;
      if (animationProgress !== undefined) {
        elapsedRef.current = THREE.MathUtils.clamp(animationProgress, 0, 1) * Math.PI * 2;
      } else if (!isStatic && isPlayingRef.current) {
        elapsedRef.current += delta * Math.max(0.05, speed);
      }

      const activeTime = isStatic ? 0 : elapsedRef.current;
      const total = current.entries.length;
      for (let i = 0; i < total; i += 1) {
        const entry = current.entries[i];
        const angle = computeOrigamiFoldAngle(i, total, activeTime, foldStrength, isStatic);
        entry.pivot.rotation.y = i % 2 === 0 ? angle : -angle;
      }
    });

    if (!sceneData) {
      return null;
    }

    return (
      <group scale={scale}>
        {sceneData.entries.map((entry) => (
          <primitive key={`${textKey}-origami-${entry.index}`} object={entry.pivot} />
        ))}
      </group>
    );
  },
);

export default OrigamiFoldText;

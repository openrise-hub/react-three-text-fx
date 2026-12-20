import { useFrame, useLoader, useThree } from "@react-three/fiber";
import { forwardRef, useEffect, useImperativeHandle, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { TextGeometry } from "three/examples/jsm/geometries/TextGeometry.js";
import { FontLoader } from "three/examples/jsm/loaders/FontLoader.js";
import { computeElasticGlyphScale } from "../geometry/elastic";
import { computeGlyphLinePositions, type MeasuredGlyph } from "../geometry/magnetic";
import { centerGeometry, computeResponsiveScale, getTextKey } from "../geometry/text";
import { usePrefersReducedMotion } from "../hooks/usePrefersReducedMotion";

export interface ElasticStretchTextHandle {
  play: () => void;
  pause: () => void;
  reset: () => void;
  setProgress: (progress: number) => void;
}

export interface ElasticStretchTextProps {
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
  elasticity?: number;
  speed?: number;
  animationProgress?: number;
  autoplay?: boolean;
  respectReducedMotion?: boolean;
}

type ElasticEntry = {
  mesh: THREE.Mesh<THREE.BufferGeometry, THREE.MeshPhongMaterial>;
  baseX: number;
  baseY: number;
  index: number;
};

type ElasticSceneData = {
  entries: ElasticEntry[];
  geometries: THREE.BufferGeometry[];
  material: THREE.MeshPhongMaterial;
};

export const ElasticStretchText = forwardRef<ElasticStretchTextHandle, ElasticStretchTextProps>(
  function ElasticStretchText(
    {
      text,
      fontPath,
      color = 0xa3e635,
      specular = 0xffffff,
      shininess = 48,
      fontSize = 64,
      depth = 16,
      curveSegments = 14,
      bevelSize = 1.6,
      bevelThickness = 1.6,
      letterSpacing = 8,
      elasticity = 0.36,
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
    const sceneRef = useRef<ElasticSceneData | null>(null);
    const initialAppearanceRef = useRef({ color, specular, shininess });

    const [sceneData, setSceneData] = useState<ElasticSceneData | null>(null);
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
      });

      const entries: ElasticEntry[] = [];
      for (let i = 0; i < positioned.length; i += 1) {
        const item = positioned[i];
        const geo = geometries[i];
        if (!geo) {
          continue;
        }
        const mesh = new THREE.Mesh(geo, material);
        mesh.position.set(item.baseX, item.baseY, 0);
        entries.push({ mesh, baseX: item.baseX, baseY: item.baseY, index: i });
      }

      const created: ElasticSceneData = { entries, geometries, material };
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
      const activeTime = isStatic ? 0 : elapsedRef.current;
      for (let i = 0; i < total; i += 1) {
        const entry = current.entries[i];
        const s = computeElasticGlyphScale(i, total, activeTime, elasticity, isStatic);
        entry.mesh.scale.set(s.sx, s.sy, s.sz);
        entry.mesh.position.set(entry.baseX, entry.baseY + s.offsetY, 0);
      }
    });

    if (!sceneData) {
      return null;
    }

    return (
      <group scale={scale}>
        {sceneData.entries.map((entry) => (
          <primitive key={`${textKey}-elastic-${entry.index}`} object={entry.mesh} />
        ))}
      </group>
    );
  },
);

export default ElasticStretchText;

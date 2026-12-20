import { useFrame, useLoader, useThree } from "@react-three/fiber";
import { forwardRef, useEffect, useImperativeHandle, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { TextGeometry } from "three/examples/jsm/geometries/TextGeometry.js";
import { FontLoader } from "three/examples/jsm/loaders/FontLoader.js";
import {
  computeDominoFlipRotation,
  computeGlyphLinePositions,
  createInitialGlyphSpringState,
  type GlyphSpringState,
  type MeasuredGlyph,
  stepMagneticGlyphSpring,
} from "../geometry/magnetic";
import { centerGeometry, computeResponsiveScale, getTextKey } from "../geometry/text";
import { usePrefersReducedMotion } from "../hooks/usePrefersReducedMotion";

export interface MagneticGlyphTextHandle {
  play: () => void;
  pause: () => void;
  reset: () => void;
  triggerWave: () => void;
  setProgress: (progress: number) => void;
}

export interface MagneticGlyphTextProps {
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
  repelRadius?: number;
  repelStrength?: number;
  springStiffness?: number;
  springDamping?: number;
  waveTilt?: number;
  speed?: number;
  animationProgress?: number;
  autoplay?: boolean;
  respectReducedMotion?: boolean;
}

type GlyphEntry = {
  mesh: THREE.Mesh<TextGeometry, THREE.MeshPhongMaterial>;
  baseX: number;
  baseY: number;
  index: number;
  spring: GlyphSpringState;
};

type MagneticSceneData = {
  entries: GlyphEntry[];
  material: THREE.MeshPhongMaterial;
  hitWidth: number;
  hitHeight: number;
};

const SCRATCH_VEC = new THREE.Vector3();

export const MagneticGlyphText = forwardRef<MagneticGlyphTextHandle, MagneticGlyphTextProps>(
  function MagneticGlyphText(
    {
      text,
      fontPath,
      color = 0xffdb33,
      specular = 0xffffff,
      shininess = 46,
      fontSize = 62,
      depth = 16,
      curveSegments = 14,
      bevelSize = 1.6,
      bevelThickness = 1.6,
      letterSpacing = 6,
      repelRadius = 120,
      repelStrength = 42,
      springStiffness = 120,
      springDamping = 14,
      waveTilt = 0.35,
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
    const wavePulseRef = useRef<number | null>(null);
    const isHoveringRef = useRef(false);
    const pointerRef = useRef<[number, number, number]>([0, 0, 0]);
    const sceneRef = useRef<MagneticSceneData | null>(null);
    const initialAppearanceRef = useRef({ color, specular, shininess });

    const [sceneData, setSceneData] = useState<MagneticSceneData | null>(null);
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
      const createdGeometries: TextGeometry[] = [];
      const measuredLines: MeasuredGlyph[][] = [];
      const spaceWidth = fontSize * 0.36;

      for (const lineText of lines) {
        const chars = Array.from(lineText);
        const measuredRow: MeasuredGlyph[] = [];
        for (const char of chars) {
          if (char.trim().length === 0) {
            measuredRow.push({ char, width: spaceWidth });
            continue;
          }

          const geometry = new TextGeometry(char, {
            font,
            size: fontSize,
            depth,
            curveSegments,
            bevelEnabled: true,
            bevelSize,
            bevelThickness,
          });
          centerGeometry(geometry);
          geometry.computeBoundingBox();
          const width = geometry.boundingBox
            ? geometry.boundingBox.max.x - geometry.boundingBox.min.x
            : fontSize * 0.55;
          createdGeometries.push(geometry);
          measuredRow.push({ char, width });
        }
        measuredLines.push(measuredRow);
      }

      const positioned = computeGlyphLinePositions(measuredLines, {
        fontSize,
        letterSpacing,
      });

      const appearance = initialAppearanceRef.current;
      const material = new THREE.MeshPhongMaterial({
        color: new THREE.Color(appearance.color),
        specular: new THREE.Color(appearance.specular),
        shininess: appearance.shininess,
      });

      const entries: GlyphEntry[] = [];
      let minX = Number.POSITIVE_INFINITY;
      let maxX = Number.NEGATIVE_INFINITY;
      let minY = Number.POSITIVE_INFINITY;
      let maxY = Number.NEGATIVE_INFINITY;

      for (let i = 0; i < positioned.length; i += 1) {
        const item = positioned[i];
        const geometry = createdGeometries[i];
        if (!geometry) {
          continue;
        }
        const mesh = new THREE.Mesh(geometry, material);
        mesh.position.set(item.baseX, item.baseY, 0);
        entries.push({
          mesh,
          baseX: item.baseX,
          baseY: item.baseY,
          index: item.glyphIndex,
          spring: createInitialGlyphSpringState(),
        });

        if (geometry.boundingBox) {
          minX = Math.min(minX, item.baseX + geometry.boundingBox.min.x);
          maxX = Math.max(maxX, item.baseX + geometry.boundingBox.max.x);
          minY = Math.min(minY, item.baseY + geometry.boundingBox.min.y);
          maxY = Math.max(maxY, item.baseY + geometry.boundingBox.max.y);
        }
      }

      const hitWidth = Number.isFinite(minX) ? Math.max(220, maxX - minX + 120) : 260;
      const hitHeight = Number.isFinite(minY) ? Math.max(120, maxY - minY + 120) : 140;

      const created: MagneticSceneData = { entries, material, hitWidth, hitHeight };
      sceneRef.current = created;
      setSceneData(created);

      return () => {
        sceneRef.current = null;
        for (const geometry of createdGeometries) {
          geometry.dispose();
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
          wavePulseRef.current = null;
          if (sceneRef.current) {
            for (const entry of sceneRef.current.entries) {
              entry.spring = createInitialGlyphSpringState();
            }
          }
        },
        triggerWave: () => {
          wavePulseRef.current = 0;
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
      if (!isStatic && isPlayingRef.current && animationProgress === undefined) {
        elapsedRef.current += delta * Math.max(0.05, speed);
      }

      let dominoProgress = 0;
      if (animationProgress !== undefined) {
        dominoProgress = THREE.MathUtils.clamp(animationProgress, 0, 1);
      } else if (wavePulseRef.current !== null && !isStatic) {
        wavePulseRef.current += delta * Math.max(0.25, speed) * 0.7;
        if (wavePulseRef.current >= 1) {
          wavePulseRef.current = null;
        } else {
          dominoProgress = wavePulseRef.current;
        }
      }

      const total = current.entries.length;
      const params = {
        repelRadius,
        repelStrength,
        springStiffness,
        springDamping,
        waveTilt,
      };

      for (let i = 0; i < total; i += 1) {
        const entry = current.entries[i];
        stepMagneticGlyphSpring(
          entry.spring,
          [entry.baseX, entry.baseY, 0],
          pointerRef.current,
          isHoveringRef.current && animationProgress === undefined,
          params,
          delta,
          isStatic,
        );

        const dominoRx = isStatic
          ? 0
          : computeDominoFlipRotation(entry.index, total, dominoProgress);
        const idlePhase =
          isStatic || animationProgress !== undefined
            ? 0
            : elapsedRef.current * 2.1 - entry.index * 0.52;
        const idleY = isStatic || animationProgress !== undefined ? 0 : Math.sin(idlePhase) * 6;
        const idleTilt =
          isStatic || animationProgress !== undefined ? 0 : Math.cos(idlePhase) * waveTilt * 0.35;

        entry.mesh.position.set(
          entry.baseX + entry.spring.dx,
          entry.baseY + entry.spring.dy + idleY,
          entry.spring.dz,
        );
        entry.mesh.rotation.set(entry.spring.rx + dominoRx + idleTilt, entry.spring.ry, 0);
      }
    });

    if (!sceneData) {
      return null;
    }

    return (
      <group scale={scale}>
        {sceneData.entries.map((entry) => (
          <primitive key={`${textKey}-glyph-${entry.index}`} object={entry.mesh} />
        ))}
        <mesh
          onPointerOver={() => {
            isHoveringRef.current = true;
          }}
          onPointerOut={() => {
            isHoveringRef.current = false;
          }}
          onPointerMove={(event) => {
            isHoveringRef.current = true;
            SCRATCH_VEC.copy(event.point);
            event.object.worldToLocal(SCRATCH_VEC);
            pointerRef.current = [SCRATCH_VEC.x, SCRATCH_VEC.y, SCRATCH_VEC.z];
          }}
        >
          <planeGeometry args={[sceneData.hitWidth, sceneData.hitHeight]} />
          <meshBasicMaterial transparent opacity={0} depthWrite={false} />
        </mesh>
      </group>
    );
  },
);

export default MagneticGlyphText;

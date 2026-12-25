import { useFrame, useLoader, useThree } from "@react-three/fiber";
import { forwardRef, useEffect, useImperativeHandle, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { FontLoader } from "three/examples/jsm/loaders/FontLoader.js";
import {
  buildClockworkGearLayout,
  buildSpurGearShape,
  type ClockworkGearSpec,
} from "../geometry/clockwork";
import { buildCenteredLineGeometries, computeResponsiveScale, getTextKey } from "../geometry/text";
import { usePrefersReducedMotion } from "../hooks/usePrefersReducedMotion";

export interface GearClockworkTextHandle {
  play: () => void;
  pause: () => void;
  reset: () => void;
  setProgress: (progress: number) => void;
}

export interface GearClockworkTextProps {
  text: string | string[];
  fontPath: string;
  color?: THREE.ColorRepresentation;
  gearColor?: THREE.ColorRepresentation;
  accentColor?: THREE.ColorRepresentation;
  fontSize?: number;
  depth?: number;
  curveSegments?: number;
  bevelSize?: number;
  bevelThickness?: number;
  gearCount?: number;
  speed?: number;
  animationProgress?: number;
  autoplay?: boolean;
  respectReducedMotion?: boolean;
}

type GearEntry = {
  mesh: THREE.Mesh<THREE.ExtrudeGeometry, THREE.MeshStandardMaterial>;
  spec: ClockworkGearSpec;
};

type ClockworkSceneData = {
  textMeshes: THREE.Mesh<THREE.BufferGeometry, THREE.MeshStandardMaterial>[];
  gears: GearEntry[];
  textMaterial: THREE.MeshStandardMaterial;
  gearMaterial: THREE.MeshStandardMaterial;
  accentMaterial: THREE.MeshStandardMaterial;
};

export const GearClockworkText = forwardRef<GearClockworkTextHandle, GearClockworkTextProps>(
  function GearClockworkText(
    {
      text,
      fontPath,
      color = 0xf5f5f5,
      gearColor = 0xb45309,
      accentColor = 0xffdb33,
      fontSize = 68,
      depth = 16,
      curveSegments = 12,
      bevelSize = 1.6,
      bevelThickness = 1.6,
      gearCount = 5,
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
    const sceneRef = useRef<ClockworkSceneData | null>(null);
    const initialColorsRef = useRef({ color, gearColor, accentColor });

    const [sceneData, setSceneData] = useState<ClockworkSceneData | null>(null);
    const textKey = getTextKey(text);
    const scale = useMemo(
      () => computeResponsiveScale(size.width, size.height),
      [size.height, size.width],
    );

    useEffect(() => {
      isPlayingRef.current = autoplay;
    }, [autoplay]);

    useEffect(() => {
      initialColorsRef.current = { color, gearColor, accentColor };
    }, [accentColor, color, gearColor]);

    useEffect(() => {
      const lines = textKey.split("\u0000");
      const lineGeometries = buildCenteredLineGeometries(lines, {
        font,
        fontSize,
        depth,
        curveSegments,
        bevelSize,
        bevelThickness,
      });

      const textMaterial = new THREE.MeshStandardMaterial({
        color: new THREE.Color(initialColorsRef.current.color),
        roughness: 0.28,
        metalness: 0.72,
      });
      const gearMaterial = new THREE.MeshStandardMaterial({
        color: new THREE.Color(initialColorsRef.current.gearColor),
        roughness: 0.32,
        metalness: 0.84,
      });
      const accentMaterial = new THREE.MeshStandardMaterial({
        color: new THREE.Color(initialColorsRef.current.accentColor),
        roughness: 0.24,
        metalness: 0.88,
      });

      let maxSpan = 280;
      const textMeshes = lineGeometries.map(({ geometry, yOffset }) => {
        geometry.computeBoundingBox();
        if (geometry.boundingBox) {
          maxSpan = Math.max(maxSpan, geometry.boundingBox.max.x - geometry.boundingBox.min.x);
        }
        const mesh = new THREE.Mesh(geometry, textMaterial);
        mesh.position.y = yOffset;
        mesh.position.z = 8;
        return mesh;
      });

      const layout = buildClockworkGearLayout(maxSpan, gearCount);
      const gearGeometries: THREE.ExtrudeGeometry[] = [];
      const gears: GearEntry[] = layout.map((spec) => {
        const shape = buildSpurGearShape(
          spec.teeth,
          spec.pitchRadius,
          spec.toothDepth,
          spec.boreRadius,
        );
        const gearGeo = new THREE.ExtrudeGeometry(shape, {
          depth: 8,
          bevelEnabled: true,
          bevelThickness: 1.2,
          bevelSize: 1.0,
          bevelSegments: 2,
          curveSegments: 8,
        });
        gearGeo.center();
        gearGeometries.push(gearGeo);
        const mesh = new THREE.Mesh(gearGeo, spec.isAccent ? accentMaterial : gearMaterial);
        mesh.position.set(spec.x, spec.y, spec.z);
        return { mesh, spec };
      });

      const created: ClockworkSceneData = {
        textMeshes,
        gears,
        textMaterial,
        gearMaterial,
        accentMaterial,
      };
      sceneRef.current = created;
      setSceneData(created);

      return () => {
        sceneRef.current = null;
        for (const mesh of textMeshes) {
          mesh.geometry.dispose();
        }
        for (const g of gearGeometries) {
          g.dispose();
        }
        textMaterial.dispose();
        gearMaterial.dispose();
        accentMaterial.dispose();
      };
    }, [bevelSize, bevelThickness, curveSegments, depth, font, fontSize, gearCount, textKey]);

    useEffect(() => {
      if (!sceneData) {
        return;
      }
      sceneData.textMaterial.color.set(color);
      sceneData.gearMaterial.color.set(gearColor);
      sceneData.accentMaterial.color.set(accentColor);
    }, [accentColor, color, gearColor, sceneData]);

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

      for (const entry of current.gears) {
        const angle = isStatic ? 0 : elapsedRef.current * 0.65 * entry.spec.speedRatio;
        entry.mesh.rotation.z = entry.spec.phaseOffset + angle;
      }
    });

    if (!sceneData) {
      return null;
    }

    return (
      <group scale={scale}>
        {sceneData.gears.map((entry, index) => (
          <primitive key={`gear-${index}`} object={entry.mesh} />
        ))}
        {sceneData.textMeshes.map((mesh, index) => (
          <primitive key={`${textKey}-clockwork-${index}`} object={mesh} />
        ))}
      </group>
    );
  },
);

export default GearClockworkText;

import { useFrame, useLoader, useThree } from "@react-three/fiber";
import { forwardRef, useEffect, useImperativeHandle, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { TextGeometry } from "three/examples/jsm/geometries/TextGeometry.js";
import { FontLoader } from "three/examples/jsm/loaders/FontLoader.js";
import {
  computeDropProgressPose,
  createDropBodies,
  type DropBody,
  launchDropBodies,
  stepDropBodies,
} from "../geometry/gravity";
import { computeGlyphLinePositions, type MeasuredGlyph } from "../geometry/magnetic";
import { centerGeometry, computeResponsiveScale, getTextKey } from "../geometry/text";
import { usePrefersReducedMotion } from "../hooks/usePrefersReducedMotion";

export interface GravityDropTextHandle {
  play: () => void;
  pause: () => void;
  drop: () => void;
  launch: () => void;
  setProgress: (progress: number) => void;
}

export interface GravityDropTextProps {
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
  gravity?: number;
  restitution?: number;
  dropHeight?: number;
  cycleDuration?: number;
  speed?: number;
  animationProgress?: number;
  autoplay?: boolean;
  respectReducedMotion?: boolean;
}

type GravityEntry = {
  mesh: THREE.Mesh<TextGeometry, THREE.MeshPhongMaterial>;
  body: DropBody;
};

type GravitySceneData = {
  entries: GravityEntry[];
  bodies: DropBody[];
  material: THREE.MeshPhongMaterial;
  floorY: number;
};

export const GravityDropText = forwardRef<GravityDropTextHandle, GravityDropTextProps>(
  function GravityDropText(
    {
      text,
      fontPath,
      color = 0xffdb33,
      specular = 0xffffff,
      shininess = 42,
      fontSize = 62,
      depth = 16,
      curveSegments = 14,
      bevelSize = 1.6,
      bevelThickness = 1.6,
      letterSpacing = 6,
      gravity = 420,
      restitution = 0.58,
      dropHeight = 180,
      cycleDuration = 5,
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
    const cycleElapsedRef = useRef(0);
    const sceneRef = useRef<GravitySceneData | null>(null);
    const initialAppearanceRef = useRef({ color, specular, shininess });

    const [sceneData, setSceneData] = useState<GravitySceneData | null>(null);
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
      const radii: number[] = [];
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
          const height = geometry.boundingBox
            ? geometry.boundingBox.max.y - geometry.boundingBox.min.y
            : fontSize * 0.8;
          createdGeometries.push(geometry);
          radii.push(Math.max(width, height) * 0.44);
          measuredRow.push({ char, width });
        }
        measuredLines.push(measuredRow);
      }

      const positioned = computeGlyphLinePositions(measuredLines, {
        fontSize,
        letterSpacing,
      });

      const bodies = createDropBodies(
        positioned.map((item, i) => ({
          baseX: item.baseX,
          baseY: item.baseY,
          radius: radii[i] ?? fontSize * 0.4,
        })),
        dropHeight,
      );

      const appearance = initialAppearanceRef.current;
      const material = new THREE.MeshPhongMaterial({
        color: new THREE.Color(appearance.color),
        specular: new THREE.Color(appearance.specular),
        shininess: appearance.shininess,
      });

      const floorY = -Math.max(60, fontSize * 1.15);
      const entries: GravityEntry[] = [];
      for (let i = 0; i < bodies.length; i += 1) {
        const geometry = createdGeometries[i];
        if (!geometry) {
          continue;
        }
        const mesh = new THREE.Mesh(geometry, material);
        mesh.position.set(bodies[i].x, bodies[i].y, 0);
        entries.push({ mesh, body: bodies[i] });
      }

      cycleElapsedRef.current = 0;
      const created: GravitySceneData = { entries, bodies, material, floorY };
      sceneRef.current = created;
      setSceneData(created);

      return () => {
        sceneRef.current = null;
        for (const geometry of createdGeometries) {
          geometry.dispose();
        }
        material.dispose();
      };
    }, [
      bevelSize,
      bevelThickness,
      curveSegments,
      depth,
      dropHeight,
      font,
      fontSize,
      letterSpacing,
      textKey,
    ]);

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
        drop: () => {
          cycleElapsedRef.current = 0;
          const current = sceneRef.current;
          if (!current) {
            return;
          }
          for (const entry of current.entries) {
            entry.body.x = entry.body.baseX;
            entry.body.y = entry.body.baseY + dropHeight + entry.body.seed * dropHeight * 0.5;
            entry.body.vx = (entry.body.seed - 0.5) * 24;
            entry.body.vy = 0;
            entry.body.rz = (entry.body.seed - 0.5) * 0.9;
            entry.body.vrz = (entry.body.seed - 0.5) * 2.5;
          }
        },
        launch: () => {
          cycleElapsedRef.current = 0;
          const current = sceneRef.current;
          if (!current) {
            return;
          }
          launchDropBodies(current.bodies, Math.max(240, gravity * 0.7));
        },
        setProgress: (progress: number) => {
          const current = sceneRef.current;
          if (!current) {
            return;
          }
          for (const entry of current.entries) {
            const pose = computeDropProgressPose(
              progress,
              entry.body.baseX,
              entry.body.baseY,
              dropHeight,
              current.floorY,
              entry.body.radius,
            );
            entry.body.x = pose.x;
            entry.body.y = pose.y;
            entry.body.rz = pose.rz;
          }
        },
      }),
      [dropHeight, gravity],
    );

    useFrame((_, delta) => {
      const current = sceneRef.current;
      if (!current || current.entries.length === 0) {
        return;
      }

      const isStatic = shouldReduceMotion && animationProgress === undefined;
      if (animationProgress !== undefined) {
        const clamped = THREE.MathUtils.clamp(animationProgress, 0, 1);
        for (let i = 0; i < current.entries.length; i += 1) {
          const entry = current.entries[i];
          const pose = computeDropProgressPose(
            clamped,
            entry.body.baseX,
            entry.body.baseY,
            dropHeight,
            current.floorY,
            entry.body.radius,
          );
          entry.mesh.position.set(pose.x, pose.y, 0);
          entry.mesh.rotation.z = pose.rz;
        }
        return;
      }

      if (!isStatic && isPlayingRef.current) {
        const step = delta * Math.max(0.05, speed);
        cycleElapsedRef.current += step;
        if (cycleDuration > 0 && cycleElapsedRef.current >= cycleDuration) {
          cycleElapsedRef.current = 0;
          launchDropBodies(current.bodies, Math.max(220, gravity * 0.68));
        }
      }

      stepDropBodies(current.bodies, delta * Math.max(0.25, speed), {
        gravity,
        restitution,
        floorY: current.floorY,
        reducedMotion: isStatic,
      });

      for (let i = 0; i < current.entries.length; i += 1) {
        const entry = current.entries[i];
        entry.mesh.position.set(entry.body.x, entry.body.y, 0);
        entry.mesh.rotation.z = entry.body.rz;
      }
    });

    if (!sceneData) {
      return null;
    }

    return (
      <group
        scale={scale}
        onPointerDown={() => {
          const current = sceneRef.current;
          if (!current) {
            return;
          }
          launchDropBodies(current.bodies, Math.max(240, gravity * 0.7));
        }}
      >
        {sceneData.entries.map((entry, index) => (
          <primitive key={`${textKey}-drop-${index}`} object={entry.mesh} />
        ))}
      </group>
    );
  },
);

export default GravityDropText;

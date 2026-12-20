import { useFrame, useLoader, useThree } from "@react-three/fiber";
import { forwardRef, useEffect, useImperativeHandle, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { FontLoader } from "three/examples/jsm/loaders/FontLoader.js";
import { buildCenteredLineGeometries, computeResponsiveScale, getTextKey } from "../geometry/text";
import { computeTrailLayerPoses, type TrailPattern } from "../geometry/trail";
import { usePrefersReducedMotion } from "../hooks/usePrefersReducedMotion";

export interface TrailEchoTextHandle {
  play: () => void;
  pause: () => void;
  reset: () => void;
  setProgress: (progress: number) => void;
}

export interface TrailEchoTextProps {
  text: string | string[];
  fontPath: string;
  color?: THREE.ColorRepresentation;
  fontSize?: number;
  depth?: number;
  curveSegments?: number;
  bevelSize?: number;
  bevelThickness?: number;
  trailCount?: number;
  trailSpread?: number;
  motionRadius?: number;
  hueSpread?: number;
  pattern?: TrailPattern;
  speed?: number;
  animationProgress?: number;
  autoplay?: boolean;
  respectReducedMotion?: boolean;
}

type TrailLayerEntry = {
  group: THREE.Group;
  material: THREE.MeshPhongMaterial | THREE.MeshBasicMaterial;
};

type TrailSceneData = {
  geometries: THREE.BufferGeometry[];
  layers: TrailLayerEntry[];
};

const BASE_COLOR = new THREE.Color();
const BASE_HSL = { h: 0, s: 0, l: 0 };

export const TrailEchoText = forwardRef<TrailEchoTextHandle, TrailEchoTextProps>(
  function TrailEchoText(
    {
      text,
      fontPath,
      color = 0xffdb33,
      fontSize = 60,
      depth = 14,
      curveSegments = 14,
      bevelSize = 1.6,
      bevelThickness = 1.6,
      trailCount = 8,
      trailSpread = 0.14,
      motionRadius = 36,
      hueSpread = 0.28,
      pattern = "lissajous",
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

    const safeTrailCount = Math.max(2, Math.min(16, Math.round(trailCount)));
    const isPlayingRef = useRef(autoplay);
    const elapsedRef = useRef(0);
    const sceneRef = useRef<TrailSceneData | null>(null);
    const initialColorRef = useRef(color);

    const [sceneData, setSceneData] = useState<TrailSceneData | null>(null);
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
      const lineGeometries = buildCenteredLineGeometries(lines, {
        font,
        fontSize,
        depth,
        curveSegments,
        bevelSize,
        bevelThickness,
      });

      const geometries = lineGeometries.map((item) => item.geometry);
      const layers: TrailLayerEntry[] = [];
      const base = new THREE.Color(initialColorRef.current);

      for (let i = 0; i < safeTrailCount; i += 1) {
        const group = new THREE.Group();
        const material =
          i === 0
            ? new THREE.MeshPhongMaterial({
                color: base.clone(),
                specular: new THREE.Color(0xffffff),
                shininess: 48,
              })
            : new THREE.MeshBasicMaterial({
                color: base.clone(),
                transparent: true,
                opacity: 0.4,
                depthWrite: false,
                blending: THREE.AdditiveBlending,
              });

        for (const item of lineGeometries) {
          const mesh = new THREE.Mesh(item.geometry, material);
          mesh.position.y = item.yOffset;
          mesh.renderOrder = safeTrailCount - i;
          group.add(mesh);
        }

        layers.push({ group, material });
      }

      const created: TrailSceneData = { geometries, layers };
      sceneRef.current = created;
      setSceneData(created);

      return () => {
        sceneRef.current = null;
        for (const geometry of geometries) {
          geometry.dispose();
        }
        for (const layer of layers) {
          layer.material.dispose();
        }
      };
    }, [bevelSize, bevelThickness, curveSegments, depth, font, fontSize, safeTrailCount, textKey]);

    useEffect(() => {
      if (!sceneData) {
        return;
      }
      BASE_COLOR.set(color);
      BASE_COLOR.getHSL(BASE_HSL);

      for (let i = 0; i < sceneData.layers.length; i += 1) {
        const layer = sceneData.layers[i];
        if (i === 0) {
          layer.material.color.set(color);
        } else {
          const ratio = i / Math.max(1, sceneData.layers.length - 1);
          const shiftedHue = (BASE_HSL.h + ratio * hueSpread) % 1;
          layer.material.color.setHSL(shiftedHue, Math.max(0.65, BASE_HSL.s), 0.56);
        }
      }
    }, [color, hueSpread, sceneData]);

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

      const poses = computeTrailLayerPoses({
        trailCount: current.layers.length,
        trailSpread,
        motionRadius,
        hueSpread,
        pattern,
        elapsedTime: isStatic ? 0 : elapsedRef.current,
        reducedMotion: isStatic,
      });

      for (let i = 0; i < current.layers.length; i += 1) {
        const layer = current.layers[i];
        const pose = poses[i];
        if (!pose) {
          continue;
        }
        layer.group.position.set(pose.position[0], pose.position[1], pose.position[2]);
        layer.group.rotation.set(pose.rotation[0], pose.rotation[1], pose.rotation[2]);
        layer.group.scale.setScalar(pose.scale);
        if (i > 0) {
          layer.material.opacity = isStatic ? 0 : pose.opacity;
        }
      }
    });

    if (!sceneData) {
      return null;
    }

    return (
      <group scale={scale}>
        {sceneData.layers.map((layer, index) => (
          <primitive key={`${textKey}-trail-${index}`} object={layer.group} />
        ))}
      </group>
    );
  },
);

export default TrailEchoText;

import { useFrame, useLoader, useThree } from "@react-three/fiber";
import { forwardRef, useEffect, useImperativeHandle, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { FontLoader } from "three/examples/jsm/loaders/FontLoader.js";
import { buildCenteredSliceGeometries, computeSliceLayerPoses } from "../geometry/slice";
import { computeResponsiveScale, getTextKey } from "../geometry/text";
import { usePrefersReducedMotion } from "../hooks/usePrefersReducedMotion";

export interface SliceStackTextHandle {
  play: () => void;
  pause: () => void;
  reset: () => void;
  setProgress: (progress: number) => void;
}

export interface SliceStackTextProps {
  text: string | string[];
  fontPath: string;
  color?: THREE.ColorRepresentation;
  backColor?: THREE.ColorRepresentation;
  fontSize?: number;
  curveSegments?: number;
  sliceCount?: number;
  sliceGap?: number;
  waveShear?: number;
  speed?: number;
  animationProgress?: number;
  autoplay?: boolean;
  respectReducedMotion?: boolean;
}

type SliceLayerEntry = {
  group: THREE.Group;
  material: THREE.MeshPhongMaterial;
};

type SliceSceneData = {
  geometries: THREE.ShapeGeometry[];
  layers: SliceLayerEntry[];
};

const FRONT_COLOR = new THREE.Color();
const BACK_COLOR = new THREE.Color();

export const SliceStackText = forwardRef<SliceStackTextHandle, SliceStackTextProps>(
  function SliceStackText(
    {
      text,
      fontPath,
      color = 0xffdb33,
      backColor = 0x22d3ee,
      fontSize = 68,
      curveSegments = 14,
      sliceCount = 12,
      sliceGap = 4.5,
      waveShear = 14,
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

    const safeSliceCount = Math.max(3, Math.min(24, Math.round(sliceCount)));
    const isPlayingRef = useRef(autoplay);
    const elapsedRef = useRef(0);
    const sceneRef = useRef<SliceSceneData | null>(null);
    const initialColorsRef = useRef({ color, backColor });

    const [sceneData, setSceneData] = useState<SliceSceneData | null>(null);
    const textKey = getTextKey(text);
    const scale = useMemo(
      () => computeResponsiveScale(size.width, size.height),
      [size.height, size.width],
    );

    useEffect(() => {
      isPlayingRef.current = autoplay;
    }, [autoplay]);

    useEffect(() => {
      initialColorsRef.current = { color, backColor };
    }, [backColor, color]);

    useEffect(() => {
      const lines = textKey.split("\u0000");
      const lineGeometries = buildCenteredSliceGeometries(font, lines, fontSize, curveSegments);
      const geometries = lineGeometries.map((item) => item.geometry);
      const layers: SliceLayerEntry[] = [];

      FRONT_COLOR.set(initialColorsRef.current.color);
      BACK_COLOR.set(initialColorsRef.current.backColor);

      for (let i = 0; i < safeSliceCount; i += 1) {
        const ratio = i / Math.max(1, safeSliceCount - 1);
        const layerColor = BACK_COLOR.clone().lerp(FRONT_COLOR, ratio);
        const material = new THREE.MeshPhongMaterial({
          color: layerColor,
          specular: new THREE.Color(0xffffff),
          shininess: 38,
          side: THREE.DoubleSide,
          transparent: ratio < 0.99,
          opacity: 0.4 + ratio * 0.6,
        });

        const group = new THREE.Group();
        for (const item of lineGeometries) {
          const mesh = new THREE.Mesh(item.geometry, material);
          mesh.position.y = item.yOffset;
          group.add(mesh);
        }
        layers.push({ group, material });
      }

      const created: SliceSceneData = { geometries, layers };
      sceneRef.current = created;
      setSceneData(created);

      return () => {
        sceneRef.current = null;
        for (const g of geometries) {
          g.dispose();
        }
        for (const layer of layers) {
          layer.material.dispose();
        }
      };
    }, [curveSegments, font, fontSize, safeSliceCount, textKey]);

    useEffect(() => {
      if (!sceneData) {
        return;
      }
      FRONT_COLOR.set(color);
      BACK_COLOR.set(backColor);

      for (let i = 0; i < sceneData.layers.length; i += 1) {
        const ratio = i / Math.max(1, sceneData.layers.length - 1);
        sceneData.layers[i].material.color.copy(BACK_COLOR).lerp(FRONT_COLOR, ratio);
      }
    }, [backColor, color, sceneData]);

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

      const poses = computeSliceLayerPoses({
        sliceCount: current.layers.length,
        sliceGap,
        waveShear,
        elapsedTime: isStatic ? 0 : elapsedRef.current,
        reducedMotion: isStatic,
      });

      for (let i = 0; i < current.layers.length; i += 1) {
        const pose = poses[i];
        const group = current.layers[i].group;
        group.position.set(pose.offsetX, pose.offsetY, pose.z);
        group.rotation.z = pose.rotationZ;
      }
    });

    if (!sceneData) {
      return null;
    }

    return (
      <group scale={scale}>
        {sceneData.layers.map((layer, index) => (
          <primitive key={`${textKey}-slice-${index}`} object={layer.group} />
        ))}
      </group>
    );
  },
);

export default SliceStackText;

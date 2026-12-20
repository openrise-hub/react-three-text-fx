import { useFrame, useLoader, useThree } from "@react-three/fiber";
import gsap from "gsap";
import { forwardRef, useEffect, useImperativeHandle, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { FontLoader } from "three/examples/jsm/loaders/FontLoader.js";
import { prepareBezierGeometry } from "../geometry/bezier";
import { buildCenteredLineGeometries, computeResponsiveScale, getTextKey } from "../geometry/text";
import { usePrefersReducedMotion } from "../hooks/usePrefersReducedMotion";
import { type BezierUniform, createBezierMaterial } from "../shaders/bezier";

export interface BezierTextHandle {
  play: () => void;
  pause: () => void;
  restart: () => void;
  setProgress: (progress: number) => void;
}

export interface BezierTextProps {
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
  spread?: number;
  arcHeight?: number;
  maxEdgeLength?: number;
  animationDuration?: number;
  animationProgress?: number;
  speed?: number;
  autoplay?: boolean;
  yoyo?: boolean;
  repeatDelay?: number;
  respectReducedMotion?: boolean;
  onComplete?: () => void;
}

type BezierMeshData = {
  mesh: THREE.Mesh<THREE.BufferGeometry, THREE.MeshPhongMaterial>;
  totalDuration: number;
};

export const BezierText = forwardRef<BezierTextHandle, BezierTextProps>(function BezierText(
  {
    text,
    fontPath,
    color = 0xffffff,
    specular = 0xffdb33,
    shininess = 14,
    fontSize = 40,
    depth = 12,
    curveSegments = 16,
    bevelSize = 1.5,
    bevelThickness = 1.5,
    spread = 180,
    arcHeight = 140,
    maxEdgeLength = 14,
    animationDuration = 4.2,
    animationProgress,
    speed = 1,
    autoplay = true,
    yoyo = true,
    repeatDelay = 0.6,
    respectReducedMotion = true,
    onComplete,
  },
  ref,
) {
  const { size } = useThree();
  const font = useLoader(FontLoader, fontPath);
  const prefersReducedMotion = usePrefersReducedMotion();
  const shouldReduceMotion = respectReducedMotion && prefersReducedMotion;

  const timelineState = useRef({ progress: 0 });
  const timelineRef = useRef<gsap.core.Timeline | null>(null);
  const meshDataRef = useRef<BezierMeshData[]>([]);
  const onCompleteRef = useRef(onComplete);
  const initialAppearanceRef = useRef({ color, specular, shininess });
  const [meshes, setMeshes] = useState<BezierMeshData[]>([]);

  useEffect(() => {
    onCompleteRef.current = onComplete;
  }, [onComplete]);

  useEffect(() => {
    initialAppearanceRef.current = { color, specular, shininess };
  }, [color, shininess, specular]);

  const textKey = getTextKey(text);
  const scale = useMemo(
    () => computeResponsiveScale(size.width, size.height),
    [size.height, size.width],
  );

  useEffect(() => {
    const lines = textKey.split("\u0000");
    const appearance = initialAppearanceRef.current;
    const lineGeometries = buildCenteredLineGeometries(lines, {
      font,
      fontSize,
      depth,
      curveSegments,
      bevelSize,
      bevelThickness,
    });

    const created = lineGeometries.map<BezierMeshData>(({ geometry, yOffset }) => {
      const prepared = prepareBezierGeometry(geometry, {
        spread,
        arcHeight,
        maxEdgeLength,
      });

      const material = createBezierMaterial(appearance);
      const mesh = new THREE.Mesh(prepared.geometry, material);
      mesh.frustumCulled = false;
      mesh.position.y = yOffset;

      return { mesh, totalDuration: prepared.totalDuration };
    });

    meshDataRef.current = created;
    setMeshes(created);

    return () => {
      meshDataRef.current = [];
      for (const item of created) {
        item.mesh.geometry.dispose();
        item.mesh.material.dispose();
      }
    };
  }, [
    arcHeight,
    bevelSize,
    bevelThickness,
    curveSegments,
    depth,
    font,
    fontSize,
    maxEdgeLength,
    spread,
    textKey,
  ]);

  useEffect(() => {
    for (const { mesh } of meshes) {
      mesh.material.color.set(color);
      mesh.material.specular.set(specular);
      mesh.material.shininess = shininess;
    }
  }, [color, meshes, shininess, specular]);

  useEffect(() => {
    timelineRef.current?.kill();
    timelineRef.current = null;

    if (animationProgress !== undefined) {
      timelineState.current.progress = THREE.MathUtils.clamp(animationProgress, 0, 1);
      return;
    }

    if (!autoplay || shouldReduceMotion) {
      timelineState.current.progress = 0;
      return;
    }

    const duration = Math.max(0.05, animationDuration / Math.max(speed, 0.01));
    const timeline = gsap.timeline({
      repeat: -1,
      repeatDelay,
      yoyo,
      onRepeat: () => {
        onCompleteRef.current?.();
      },
    });

    timeline.to(timelineState.current, {
      progress: 1,
      duration,
      ease: "power1.inOut",
    });

    timelineRef.current = timeline;

    return () => {
      timeline.kill();
      if (timelineRef.current === timeline) {
        timelineRef.current = null;
      }
    };
  }, [
    animationDuration,
    animationProgress,
    autoplay,
    repeatDelay,
    shouldReduceMotion,
    speed,
    yoyo,
  ]);

  useImperativeHandle(
    ref,
    () => ({
      play: () => {
        timelineRef.current?.play();
      },
      pause: () => {
        timelineRef.current?.pause();
      },
      restart: () => {
        timelineState.current.progress = 0;
        timelineRef.current?.restart(true);
      },
      setProgress: (progress: number) => {
        const clamped = THREE.MathUtils.clamp(progress, 0, 1);
        timelineState.current.progress = clamped;
        timelineRef.current?.progress(clamped);
      },
    }),
    [],
  );

  useFrame(() => {
    const progress =
      animationProgress !== undefined
        ? THREE.MathUtils.clamp(animationProgress, 0, 1)
        : shouldReduceMotion
          ? 0
          : timelineState.current.progress;

    for (const { mesh, totalDuration } of meshDataRef.current) {
      const uTime = mesh.material.userData?.uTime as BezierUniform | undefined;
      if (uTime) {
        uTime.value = totalDuration * progress;
      }
    }
  });

  return (
    <group scale={scale}>
      {meshes.map((item, index) => (
        <primitive key={`${textKey}-${index}`} object={item.mesh} />
      ))}
    </group>
  );
});

export default BezierText;

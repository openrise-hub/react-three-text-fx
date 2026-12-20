import { useFrame, useLoader, useThree } from "@react-three/fiber";
import gsap from "gsap";
import { forwardRef, useEffect, useImperativeHandle, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { TextGeometry } from "three/examples/jsm/geometries/TextGeometry.js";
import { FontLoader } from "three/examples/jsm/loaders/FontLoader.js";
import { prepareExplosionGeometry } from "../geometry/explosion";
import { usePrefersReducedMotion } from "../hooks/usePrefersReducedMotion";
import { createExplosionMaterial, type ExplosionUniform } from "../shaders/explosion";

export interface ExplodingTextHandle {
  play: () => void;
  pause: () => void;
  restart: () => void;
  setProgress: (progress: number) => void;
}

export interface ExplodingTextProps {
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
  particleRadius?: number;
  animationDuration?: number;
  animationProgress?: number;
  speed?: number;
  autoplay?: boolean;
  yoyo?: boolean;
  repeatDelay?: number;
  respectReducedMotion?: boolean;
  onComplete?: () => void;
}

type ExplosionMeshData = {
  mesh: THREE.Mesh<THREE.BufferGeometry, THREE.MeshPhongMaterial>;
  totalDuration: number;
};

export const ExplodingText = forwardRef<ExplodingTextHandle, ExplodingTextProps>(
  function ExplodingText(
    {
      text,
      fontPath,
      color = 0xffffff,
      specular = 0xcccccc,
      shininess = 4,
      fontSize = 40,
      depth = 12,
      curveSegments = 24,
      bevelSize = 2,
      bevelThickness = 2,
      particleRadius = 200,
      animationDuration = 4,
      animationProgress,
      speed = 1,
      autoplay = true,
      yoyo = true,
      repeatDelay = 0.5,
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
    const meshDataRef = useRef<ExplosionMeshData[]>([]);
    const onCompleteRef = useRef(onComplete);
    const initialAppearanceRef = useRef({ color, specular, shininess });
    const [meshes, setMeshes] = useState<ExplosionMeshData[]>([]);

    useEffect(() => {
      onCompleteRef.current = onComplete;
    }, [onComplete]);

    useEffect(() => {
      initialAppearanceRef.current = { color, specular, shininess };
    }, [color, shininess, specular]);

    const textKey = Array.isArray(text) ? text.join("\u0000") : text;

    const scale = useMemo(() => {
      const baseWidth = 1200;
      const aspectRatio = size.width / Math.max(1, size.height);
      const aspectScale = aspectRatio < 0.8 ? 0.7 : aspectRatio < 1 ? 0.85 : 1;
      const widthScale = Math.min(1, size.width / baseWidth);
      return widthScale * aspectScale;
    }, [size.height, size.width]);

    useEffect(() => {
      const lines = textKey.split("\u0000");
      const lineHeight = fontSize * 1.3;
      const totalHeight = lines.length * lineHeight;
      const appearance = initialAppearanceRef.current;

      const created = lines.map<ExplosionMeshData>((lineText, lineIndex) => {
        const rawGeometry = new TextGeometry(lineText, {
          font,
          size: fontSize,
          depth,
          curveSegments,
          bevelEnabled: true,
          bevelSize,
          bevelThickness,
        });

        rawGeometry.computeBoundingBox();
        const sizeVec = new THREE.Vector3();
        rawGeometry.boundingBox?.getSize(sizeVec);
        const centerOffset = new THREE.Vector3();
        rawGeometry.boundingBox?.getCenter(centerOffset);
        rawGeometry.translate(-centerOffset.x, -centerOffset.y, -centerOffset.z);

        const prepared = prepareExplosionGeometry(rawGeometry, {
          particleRadius,
        });

        const material = createExplosionMaterial(appearance);
        const mesh = new THREE.Mesh(prepared.geometry, material);
        mesh.frustumCulled = false;
        mesh.position.y = totalHeight / 2 - lineIndex * lineHeight - lineHeight / 2;

        return {
          mesh,
          totalDuration: prepared.totalDuration,
        };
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
    }, [bevelSize, bevelThickness, curveSegments, depth, font, fontSize, particleRadius, textKey]);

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
        const uTime = mesh.material.userData?.uTime as ExplosionUniform | undefined;
        if (uTime) {
          uTime.value = totalDuration * progress;
        }
      }
    });

    return (
      <group scale={scale}>
        {meshes.map((meshData, index) => (
          <primitive key={`${textKey}-${index}`} object={meshData.mesh} />
        ))}
      </group>
    );
  },
);

export default ExplodingText;

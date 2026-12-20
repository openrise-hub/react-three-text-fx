import { useFrame, useLoader, useThree } from "@react-three/fiber";
import { forwardRef, useEffect, useImperativeHandle, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { TextGeometry } from "three/examples/jsm/geometries/TextGeometry.js";
import { FontLoader } from "three/examples/jsm/loaders/FontLoader.js";
import { sampleGeometrySurfacePoints } from "../geometry/particles";
import { centerGeometry, computeResponsiveScale, getTextKey } from "../geometry/text";
import { usePrefersReducedMotion } from "../hooks/usePrefersReducedMotion";
import { createParticleMorphMaterial } from "../shaders/particles";

export interface ParticleMorphTextHandle {
  play: () => void;
  pause: () => void;
  nextWord: () => void;
  setProgress: (progress: number) => void;
}

export interface ParticleMorphTextProps {
  text: string | string[];
  fontPath: string;
  color?: THREE.ColorRepresentation;
  fontSize?: number;
  depth?: number;
  curveSegments?: number;
  bevelSize?: number;
  bevelThickness?: number;
  particleCount?: number;
  pointSize?: number;
  repelRadius?: number;
  repelStrength?: number;
  morphDuration?: number;
  holdDuration?: number;
  speed?: number;
  animationProgress?: number;
  autoplay?: boolean;
  respectReducedMotion?: boolean;
}

type ParticleSystemData = {
  points: THREE.Points<THREE.BufferGeometry, THREE.ShaderMaterial>;
  samples: Float32Array[];
  hitWidth: number;
  hitHeight: number;
};

function applyWordPair(data: ParticleSystemData, fromIdx: number, toIdx: number): void {
  const posAttr = data.points.geometry.getAttribute("position") as THREE.BufferAttribute;
  const targetAttr = data.points.geometry.getAttribute("aTarget") as THREE.BufferAttribute;
  (posAttr.array as Float32Array).set(data.samples[fromIdx]);
  (targetAttr.array as Float32Array).set(data.samples[toIdx]);
  posAttr.needsUpdate = true;
  targetAttr.needsUpdate = true;
}

export const ParticleMorphText = forwardRef<ParticleMorphTextHandle, ParticleMorphTextProps>(
  function ParticleMorphText(
    {
      text,
      fontPath,
      color = 0xffdb33,
      fontSize = 56,
      depth = 10,
      curveSegments = 12,
      bevelSize = 1,
      bevelThickness = 1,
      particleCount = 3200,
      pointSize = 3.2,
      repelRadius = 85,
      repelStrength = 48,
      morphDuration = 1.6,
      holdDuration = 1.6,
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
    const cycleRef = useRef(0);
    const wordIndexRef = useRef(0);
    const hoverTargetRef = useRef(0);
    const hoverStrengthRef = useRef(0);
    const pointerRef = useRef(new THREE.Vector3(0, 0, 0));
    const systemRef = useRef<ParticleSystemData | null>(null);
    const initialOptionsRef = useRef({ color, pointSize, repelRadius, repelStrength });

    const [system, setSystem] = useState<ParticleSystemData | null>(null);
    const textKey = getTextKey(text);
    const scale = useMemo(
      () => computeResponsiveScale(size.width, size.height),
      [size.height, size.width],
    );

    useEffect(() => {
      isPlayingRef.current = autoplay;
    }, [autoplay]);

    useEffect(() => {
      initialOptionsRef.current = { color, pointSize, repelRadius, repelStrength };
    }, [color, pointSize, repelRadius, repelStrength]);

    useEffect(() => {
      const words = textKey.split("\u0000").filter((item) => item.trim().length > 0);
      const effectiveWords = words.length > 0 ? words : ["TEXT FX"];
      const safeCount = Math.max(100, Math.min(12000, Math.floor(particleCount)));

      let hitWidth = 220;
      let hitHeight = 120;

      const samples = effectiveWords.map((word) => {
        const geometry = new TextGeometry(word, {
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
        if (geometry.boundingBox) {
          const boxSize = new THREE.Vector3();
          geometry.boundingBox.getSize(boxSize);
          hitWidth = Math.max(hitWidth, boxSize.x + 80);
          hitHeight = Math.max(hitHeight, boxSize.y + 80);
        }
        const pts = sampleGeometrySurfacePoints(geometry, safeCount);
        geometry.dispose();
        return pts;
      });

      const seeds = new Float32Array(safeCount);
      for (let i = 0; i < safeCount; i += 1) {
        seeds[i] = Math.random();
      }

      const initialSource = new Float32Array(samples[0]);
      const initialTarget = new Float32Array(samples[samples.length > 1 ? 1 : 0]);

      const bufferGeometry = new THREE.BufferGeometry();
      bufferGeometry.setAttribute("position", new THREE.BufferAttribute(initialSource, 3));
      bufferGeometry.setAttribute("aTarget", new THREE.BufferAttribute(initialTarget, 3));
      bufferGeometry.setAttribute("aSeed", new THREE.BufferAttribute(seeds, 1));

      const material = createParticleMorphMaterial(initialOptionsRef.current);
      const points = new THREE.Points(bufferGeometry, material);
      points.frustumCulled = false;

      const nextSystem: ParticleSystemData = { points, samples, hitWidth, hitHeight };
      wordIndexRef.current = 0;
      cycleRef.current = 0;
      systemRef.current = nextSystem;
      setSystem(nextSystem);

      return () => {
        systemRef.current = null;
        bufferGeometry.dispose();
        material.dispose();
      };
    }, [bevelSize, bevelThickness, curveSegments, depth, font, fontSize, particleCount, textKey]);

    useEffect(() => {
      if (!system) {
        return;
      }
      const u = system.points.material.uniforms;
      u.uColor.value.set(color);
      u.uPointSize.value = pointSize;
      u.uRepelRadius.value = repelRadius;
      u.uRepelStrength.value = repelStrength;
      u.uReducedMotion.value = shouldReduceMotion ? 1 : 0;
    }, [color, pointSize, repelRadius, repelStrength, shouldReduceMotion, system]);

    useImperativeHandle(
      ref,
      () => ({
        play: () => {
          isPlayingRef.current = true;
        },
        pause: () => {
          isPlayingRef.current = false;
        },
        nextWord: () => {
          const data = systemRef.current;
          if (!data || data.samples.length <= 1) {
            return;
          }
          const next = (wordIndexRef.current + 1) % data.samples.length;
          const after = (next + 1) % data.samples.length;
          wordIndexRef.current = next;
          cycleRef.current = 0;
          applyWordPair(data, next, after);
        },
        setProgress: (progress: number) => {
          const data = systemRef.current;
          if (!data) {
            return;
          }
          data.points.material.uniforms.uMorph.value = THREE.MathUtils.clamp(progress, 0, 1);
        },
      }),
      [],
    );

    useFrame((_, delta) => {
      const data = systemRef.current;
      if (!data) {
        return;
      }

      const u = data.points.material.uniforms;
      hoverStrengthRef.current = THREE.MathUtils.lerp(
        hoverStrengthRef.current,
        hoverTargetRef.current,
        Math.min(1, delta * 8),
      );
      u.uHoverStrength.value = hoverStrengthRef.current;
      u.uPointer.value.copy(pointerRef.current);

      if (shouldReduceMotion) {
        u.uReducedMotion.value = 1;
        u.uTime.value = 0;
        u.uMorph.value = 0;
        return;
      }

      u.uReducedMotion.value = 0;
      if (isPlayingRef.current) {
        elapsedRef.current += delta * Math.max(0.05, speed);
      }
      u.uTime.value = elapsedRef.current;

      if (animationProgress !== undefined) {
        u.uMorph.value = THREE.MathUtils.clamp(animationProgress, 0, 1);
        return;
      }

      if (data.samples.length <= 1) {
        u.uMorph.value = 0;
        return;
      }

      if (isPlayingRef.current) {
        cycleRef.current += delta * Math.max(0.05, speed);
      }

      const totalCycle = Math.max(0.2, holdDuration + morphDuration);
      if (cycleRef.current >= totalCycle) {
        cycleRef.current -= totalCycle;
        const nextIdx = (wordIndexRef.current + 1) % data.samples.length;
        const afterIdx = (nextIdx + 1) % data.samples.length;
        wordIndexRef.current = nextIdx;
        applyWordPair(data, nextIdx, afterIdx);
      }

      const morphT = THREE.MathUtils.clamp(
        (cycleRef.current - holdDuration) / Math.max(0.05, morphDuration),
        0,
        1,
      );
      u.uMorph.value = morphT;
    });

    if (!system) {
      return null;
    }

    return (
      <group scale={scale}>
        <primitive object={system.points} />
        <mesh
          onPointerOver={() => {
            hoverTargetRef.current = 1;
          }}
          onPointerOut={() => {
            hoverTargetRef.current = 0;
          }}
          onPointerMove={(event) => {
            hoverTargetRef.current = 1;
            const local = event.object.worldToLocal(event.point.clone());
            pointerRef.current.copy(local);
          }}
        >
          <planeGeometry args={[system.hitWidth, system.hitHeight]} />
          <meshBasicMaterial transparent opacity={0} depthWrite={false} />
        </mesh>
      </group>
    );
  },
);

export default ParticleMorphText;

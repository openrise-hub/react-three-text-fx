import { useFrame, useLoader, useThree } from "@react-three/fiber";
import { forwardRef, useEffect, useImperativeHandle, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { TextGeometry } from "three/examples/jsm/geometries/TextGeometry.js";
import { FontLoader } from "three/examples/jsm/loaders/FontLoader.js";
import {
  type BoidAgent,
  createBoidAgents,
  createDartGeometry,
  stepBoidAgents,
} from "../geometry/boids";
import { sampleGeometrySurfacePoints } from "../geometry/particles";
import { centerGeometry, computeResponsiveScale, getTextKey } from "../geometry/text";
import { usePrefersReducedMotion } from "../hooks/usePrefersReducedMotion";

export interface BoidsFlockTextHandle {
  play: () => void;
  pause: () => void;
  scatter: () => void;
  reset: () => void;
  setProgress: (progress: number) => void;
}

export interface BoidsFlockTextProps {
  text: string | string[];
  fontPath: string;
  color?: THREE.ColorRepresentation;
  fontSize?: number;
  depth?: number;
  curveSegments?: number;
  bevelSize?: number;
  bevelThickness?: number;
  boidCount?: number;
  boidSize?: number;
  turbulence?: number;
  repelRadius?: number;
  speed?: number;
  animationProgress?: number;
  autoplay?: boolean;
  respectReducedMotion?: boolean;
}

type BoidsSceneData = {
  mesh: THREE.InstancedMesh<THREE.BufferGeometry, THREE.MeshPhongMaterial>;
  agents: BoidAgent[];
  hitWidth: number;
  hitHeight: number;
};

const SCRATCH_OBJECT = new THREE.Object3D();
const SCRATCH_DIR = new THREE.Vector3();
const SCRATCH_LOCAL = new THREE.Vector3();

export const BoidsFlockText = forwardRef<BoidsFlockTextHandle, BoidsFlockTextProps>(
  function BoidsFlockText(
    {
      text,
      fontPath,
      color = 0xffdb33,
      fontSize = 68,
      depth = 14,
      curveSegments = 12,
      bevelSize = 1.2,
      bevelThickness = 1.2,
      boidCount = 360,
      boidSize = 4.5,
      turbulence = 18,
      repelRadius = 110,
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
    const scatterTimerRef = useRef(0);
    const isHoveringRef = useRef(false);
    const pointerRef = useRef<[number, number, number]>([0, 0, 0]);
    const sceneRef = useRef<BoidsSceneData | null>(null);
    const initialColorRef = useRef(color);

    const [sceneData, setSceneData] = useState<BoidsSceneData | null>(null);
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
      const displayLine = textKey.split("\u0000").join(" ").trim() || "TEXT FX";
      const safeCount = Math.max(80, Math.min(1200, Math.floor(boidCount)));

      const textGeo = new TextGeometry(displayLine, {
        font,
        size: fontSize,
        depth,
        curveSegments,
        bevelEnabled: true,
        bevelSize,
        bevelThickness,
      });
      centerGeometry(textGeo);
      textGeo.computeBoundingBox();

      let hitWidth = 260;
      let hitHeight = 140;
      if (textGeo.boundingBox) {
        hitWidth = Math.max(240, textGeo.boundingBox.max.x - textGeo.boundingBox.min.x + 120);
        hitHeight = Math.max(130, textGeo.boundingBox.max.y - textGeo.boundingBox.min.y + 120);
      }

      const targets = sampleGeometrySurfacePoints(textGeo, safeCount);
      textGeo.dispose();

      const agents = createBoidAgents(targets, 160);
      const dartGeometry = createDartGeometry(boidSize);
      const material = new THREE.MeshPhongMaterial({
        color: new THREE.Color(initialColorRef.current),
        specular: new THREE.Color(0xffffff),
        shininess: 54,
        side: THREE.DoubleSide,
      });

      const mesh = new THREE.InstancedMesh(dartGeometry, material, Math.max(1, agents.length));
      mesh.count = agents.length;
      mesh.frustumCulled = false;

      const created: BoidsSceneData = { mesh, agents, hitWidth, hitHeight };
      sceneRef.current = created;
      setSceneData(created);

      return () => {
        sceneRef.current = null;
        dartGeometry.dispose();
        material.dispose();
      };
    }, [
      bevelSize,
      bevelThickness,
      boidCount,
      boidSize,
      curveSegments,
      depth,
      font,
      fontSize,
      textKey,
    ]);

    useEffect(() => {
      if (!sceneData) {
        return;
      }
      sceneData.mesh.material.color.set(color);
    }, [color, sceneData]);

    useImperativeHandle(
      ref,
      () => ({
        play: () => {
          isPlayingRef.current = true;
        },
        pause: () => {
          isPlayingRef.current = false;
        },
        scatter: () => {
          scatterTimerRef.current = 0.85;
          const current = sceneRef.current;
          if (!current) {
            return;
          }
          for (const agent of current.agents) {
            const angle = agent.seed * Math.PI * 2;
            agent.vx += Math.cos(angle) * 280;
            agent.vy += Math.sin(angle * 1.7) * 220;
            agent.vz += Math.sin(angle) * 240;
          }
        },
        reset: () => {
          elapsedRef.current = 0;
          scatterTimerRef.current = 0;
        },
        setProgress: (progress: number) => {
          const current = sceneRef.current;
          if (!current) {
            return;
          }
          const t = THREE.MathUtils.clamp(progress, 0, 1);
          for (const agent of current.agents) {
            const spread = (1 - t) * 180;
            const angle = agent.seed * Math.PI * 2;
            agent.px = agent.tx + Math.cos(angle) * spread;
            agent.py = agent.ty + Math.sin(angle * 1.3) * spread * 0.65;
            agent.pz = agent.tz + Math.sin(angle) * spread * 0.5;
          }
        },
      }),
      [],
    );

    useFrame((_, delta) => {
      const current = sceneRef.current;
      if (!current || current.agents.length === 0) {
        return;
      }

      const isStatic = shouldReduceMotion && animationProgress === undefined;
      if (animationProgress !== undefined) {
        const t = THREE.MathUtils.clamp(animationProgress, 0, 1);
        for (let i = 0; i < current.agents.length; i += 1) {
          const agent = current.agents[i];
          const spread = (1 - t) * 170;
          const angle = agent.seed * Math.PI * 2;
          SCRATCH_OBJECT.position.set(
            agent.tx + Math.cos(angle) * spread,
            agent.ty + Math.sin(angle * 1.3) * spread * 0.6,
            agent.tz + Math.sin(angle) * spread * 0.55,
          );
          SCRATCH_OBJECT.rotation.set(0, angle * (1 - t), 0);
          SCRATCH_OBJECT.scale.set(1, 1, 1);
          SCRATCH_OBJECT.updateMatrix();
          current.mesh.setMatrixAt(i, SCRATCH_OBJECT.matrix);
        }
        current.mesh.instanceMatrix.needsUpdate = true;
        return;
      }

      if (!isStatic && isPlayingRef.current) {
        elapsedRef.current += delta * Math.max(0.05, speed);
      }

      if (scatterTimerRef.current > 0) {
        scatterTimerRef.current = Math.max(0, scatterTimerRef.current - delta);
      }

      stepBoidAgents(current.agents, delta * Math.max(0.25, speed), {
        elapsedTime: elapsedRef.current,
        gatherFactor: scatterTimerRef.current > 0 ? 0.12 : 1,
        turbulence,
        repelRadius,
        isHovering: isHoveringRef.current,
        pointerX: pointerRef.current[0],
        pointerY: pointerRef.current[1],
        pointerZ: pointerRef.current[2],
        reducedMotion: isStatic,
      });

      for (let i = 0; i < current.agents.length; i += 1) {
        const agent = current.agents[i];
        SCRATCH_OBJECT.position.set(agent.px, agent.py, agent.pz);
        const speedMag = Math.hypot(agent.vx, agent.vy, agent.vz);
        if (speedMag > 4) {
          SCRATCH_DIR.set(agent.px + agent.vx, agent.py + agent.vy, agent.pz + agent.vz);
          SCRATCH_OBJECT.lookAt(SCRATCH_DIR);
        } else {
          SCRATCH_OBJECT.rotation.set(0, 0, 0);
        }
        SCRATCH_OBJECT.scale.set(1, 1, 1);
        SCRATCH_OBJECT.updateMatrix();
        current.mesh.setMatrixAt(i, SCRATCH_OBJECT.matrix);
      }

      current.mesh.instanceMatrix.needsUpdate = true;
    });

    if (!sceneData) {
      return null;
    }

    return (
      <group scale={scale}>
        <primitive object={sceneData.mesh} />
        <mesh
          onPointerOver={() => {
            isHoveringRef.current = true;
          }}
          onPointerOut={() => {
            isHoveringRef.current = false;
          }}
          onPointerMove={(event) => {
            isHoveringRef.current = true;
            SCRATCH_LOCAL.copy(event.point);
            event.object.worldToLocal(SCRATCH_LOCAL);
            pointerRef.current = [SCRATCH_LOCAL.x, SCRATCH_LOCAL.y, SCRATCH_LOCAL.z];
          }}
        >
          <planeGeometry args={[sceneData.hitWidth, sceneData.hitHeight]} />
          <meshBasicMaterial transparent opacity={0} depthWrite={false} />
        </mesh>
      </group>
    );
  },
);

export default BoidsFlockText;

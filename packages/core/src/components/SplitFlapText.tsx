import { useFrame, useThree } from "@react-three/fiber";
import { forwardRef, useEffect, useImperativeHandle, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import {
  computeSplitFlapState,
  createSplitFlapAtlasTexture,
  SPLIT_FLAP_CHARSET,
} from "../geometry/splitflap";
import { computeResponsiveScale } from "../geometry/text";
import { usePrefersReducedMotion } from "../hooks/usePrefersReducedMotion";

export interface SplitFlapTextHandle {
  play: () => void;
  pause: () => void;
  flip: () => void;
  reset: () => void;
  setProgress: (progress: number) => void;
}

export interface SplitFlapTextProps {
  text: string;
  color?: THREE.ColorRepresentation;
  plateColor?: THREE.ColorRepresentation;
  tileWidth?: number;
  tileHeight?: number;
  tileGap?: number;
  speed?: number;
  animationProgress?: number;
  autoplay?: boolean;
  respectReducedMotion?: boolean;
}

type SplitFlapSlot = {
  char: string;
  topMesh: THREE.Mesh<THREE.PlaneGeometry, THREE.MeshPhongMaterial>;
  bottomMesh: THREE.Mesh<THREE.PlaneGeometry, THREE.MeshPhongMaterial>;
  leafPivot: THREE.Group;
  leafMat: THREE.MeshPhongMaterial;
};

type SplitFlapSceneData = {
  slots: SplitFlapSlot[];
  sharedGeo: THREE.PlaneGeometry[];
  materials: THREE.Material[];
  texture: THREE.CanvasTexture | null;
};

function setHalfUv(
  geo: THREE.PlaneGeometry,
  charIdx: number,
  totalChars: number,
  half: "top" | "bottom",
): void {
  const uv = geo.getAttribute("uv") as THREE.BufferAttribute;
  const u0 = charIdx / totalChars;
  const u1 = (charIdx + 1) / totalChars;
  const vTop = half === "top" ? 1 : 0.5;
  const vBot = half === "top" ? 0.5 : 0;
  uv.setXY(0, u0, vTop);
  uv.setXY(1, u1, vTop);
  uv.setXY(2, u0, vBot);
  uv.setXY(3, u1, vBot);
  uv.needsUpdate = true;
}

export const SplitFlapText = forwardRef<SplitFlapTextHandle, SplitFlapTextProps>(
  function SplitFlapText(
    {
      text,
      color = 0xffdb33,
      plateColor = 0x16171d,
      tileWidth = 38,
      tileHeight = 56,
      tileGap = 6,
      speed = 1,
      animationProgress,
      autoplay = true,
      respectReducedMotion = true,
    },
    ref,
  ) {
    const { size } = useThree();
    const prefersReducedMotion = usePrefersReducedMotion();
    const shouldReduceMotion = respectReducedMotion && prefersReducedMotion;

    const isPlayingRef = useRef(autoplay);
    const elapsedRef = useRef(0);
    const sceneRef = useRef<SplitFlapSceneData | null>(null);

    const [sceneData, setSceneData] = useState<SplitFlapSceneData | null>(null);
    const scale = useMemo(
      () => computeResponsiveScale(size.width, size.height),
      [size.height, size.width],
    );
    const colorKey = useMemo(() => new THREE.Color(color).getHexString(), [color]);
    const plateKey = useMemo(() => new THREE.Color(plateColor).getHexString(), [plateColor]);

    useEffect(() => {
      isPlayingRef.current = autoplay;
    }, [autoplay]);

    useEffect(() => {
      const chars = Array.from((text.trim() || "TEXT FX").toUpperCase()).slice(0, 12);
      const texture = createSplitFlapAtlasTexture(
        SPLIT_FLAP_CHARSET,
        `#${colorKey}`,
        `#${plateKey}`,
      );
      const halfH = tileHeight * 0.48;
      const totalWidth = chars.length * tileWidth + Math.max(0, chars.length - 1) * tileGap;
      const sharedGeo: THREE.PlaneGeometry[] = [];
      const materials: THREE.Material[] = [];
      const slots: SplitFlapSlot[] = [];

      const frameMat = new THREE.MeshPhongMaterial({
        color: 0x0b0b0f,
        specular: 0x222226,
        shininess: 18,
      });
      materials.push(frameMat);

      for (let i = 0; i < chars.length; i += 1) {
        const x = -totalWidth * 0.5 + tileWidth * 0.5 + i * (tileWidth + tileGap);
        const topGeo = new THREE.PlaneGeometry(tileWidth, halfH);
        const botGeo = new THREE.PlaneGeometry(tileWidth, halfH);
        const leafGeo = new THREE.PlaneGeometry(tileWidth, halfH);
        leafGeo.translate(0, halfH * 0.5, 0);
        sharedGeo.push(topGeo, botGeo, leafGeo);

        const topMat = new THREE.MeshPhongMaterial({
          map: texture ?? undefined,
          side: THREE.DoubleSide,
        });
        const botMat = new THREE.MeshPhongMaterial({
          map: texture ?? undefined,
          side: THREE.DoubleSide,
        });
        const leafMat = new THREE.MeshPhongMaterial({
          map: texture ?? undefined,
          side: THREE.DoubleSide,
        });
        materials.push(topMat, botMat, leafMat);

        const topMesh = new THREE.Mesh(topGeo, topMat);
        topMesh.position.set(x, halfH * 0.52, 0);
        const bottomMesh = new THREE.Mesh(botGeo, botMat);
        bottomMesh.position.set(x, -halfH * 0.52, 0);

        const leafPivot = new THREE.Group();
        leafPivot.position.set(x, 0, 1.2);
        const leafMesh = new THREE.Mesh(leafGeo, leafMat);
        leafPivot.add(leafMesh);

        slots.push({ char: chars[i], topMesh, bottomMesh, leafPivot, leafMat });
      }

      elapsedRef.current = 0;
      const created: SplitFlapSceneData = { slots, sharedGeo, materials, texture };
      sceneRef.current = created;
      setSceneData(created);

      return () => {
        sceneRef.current = null;
        for (const g of sharedGeo) {
          g.dispose();
        }
        for (const m of materials) {
          m.dispose();
        }
        texture?.dispose();
      };
    }, [colorKey, plateKey, text, tileGap, tileHeight, tileWidth]);

    useImperativeHandle(
      ref,
      () => ({
        play: () => {
          isPlayingRef.current = true;
        },
        pause: () => {
          isPlayingRef.current = false;
        },
        flip: () => {
          elapsedRef.current = 0;
        },
        reset: () => {
          elapsedRef.current = 0;
        },
        setProgress: (progress: number) => {
          elapsedRef.current = THREE.MathUtils.clamp(progress, 0, 1) * 4.5;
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
        elapsedRef.current = THREE.MathUtils.clamp(animationProgress, 0, 1) * 2.5;
      } else if (!isStatic && isPlayingRef.current) {
        elapsedRef.current += delta * Math.max(0.05, speed);
      }

      const total = SPLIT_FLAP_CHARSET.length;
      for (let i = 0; i < current.slots.length; i += 1) {
        const slot = current.slots[i];
        const state = computeSplitFlapState(
          slot.char,
          elapsedRef.current,
          i,
          SPLIT_FLAP_CHARSET,
          isStatic,
        );
        const currIdx = Math.max(0, SPLIT_FLAP_CHARSET.indexOf(state.currentChar));
        const nextIdx = Math.max(0, SPLIT_FLAP_CHARSET.indexOf(state.nextChar));
        setHalfUv(slot.topMesh.geometry, nextIdx, total, "top");
        setHalfUv(slot.bottomMesh.geometry, currIdx, total, "bottom");
        const leafGeo = slot.leafPivot.children[0] as THREE.Mesh<THREE.PlaneGeometry>;
        setHalfUv(leafGeo.geometry, currIdx, total, "top");
        slot.leafPivot.rotation.x = state.flapAngle;
      }
    });

    if (!sceneData) {
      return null;
    }

    return (
      <group scale={scale}>
        {sceneData.slots.map((slot, index) => (
          <group key={`flap-${index}`}>
            <primitive object={slot.topMesh} />
            <primitive object={slot.bottomMesh} />
            <primitive object={slot.leafPivot} />
          </group>
        ))}
      </group>
    );
  },
);

export default SplitFlapText;

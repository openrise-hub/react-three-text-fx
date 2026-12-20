import { useFrame, useLoader, useThree } from "@react-three/fiber";
import { forwardRef, useEffect, useImperativeHandle, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { FontLoader } from "three/examples/jsm/loaders/FontLoader.js";
import { computeGlyphOrbitTransform, type OrbitDirection } from "../geometry/orbit";
import { buildGlyphGeometries, computeResponsiveScale, getTextKey } from "../geometry/text";
import { usePrefersReducedMotion } from "../hooks/usePrefersReducedMotion";

export interface OrbitTextHandle {
  play: () => void;
  pause: () => void;
  reset: () => void;
  setProgress: (progress: number) => void;
}

export interface OrbitTextProps {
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
  radius?: number;
  tilt?: number;
  speed?: number;
  direction?: OrbitDirection;
  hoverSlowdown?: number;
  animationProgress?: number;
  autoplay?: boolean;
  respectReducedMotion?: boolean;
}

type OrbitGlyphData = {
  char: string;
  mesh: THREE.Mesh<THREE.BufferGeometry, THREE.MeshPhongMaterial>;
};

export const OrbitText = forwardRef<OrbitTextHandle, OrbitTextProps>(function OrbitText(
  {
    text,
    fontPath,
    color = 0xffffff,
    specular = 0xffdb33,
    shininess = 24,
    fontSize = 36,
    depth = 10,
    curveSegments = 16,
    bevelSize = 1.5,
    bevelThickness = 1.5,
    radius = 140,
    tilt = 0.28,
    speed = 0.8,
    direction = "clockwise",
    hoverSlowdown = 0.3,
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
  const isHoveredRef = useRef(false);
  const phaseRef = useRef(0);
  const glyphDataRef = useRef<OrbitGlyphData[]>([]);
  const initialAppearanceRef = useRef({ color, specular, shininess });

  const [glyphs, setGlyphs] = useState<OrbitGlyphData[]>([]);
  const textKey = getTextKey(text);

  useEffect(() => {
    isPlayingRef.current = autoplay;
  }, [autoplay]);

  useEffect(() => {
    initialAppearanceRef.current = { color, specular, shininess };
  }, [color, shininess, specular]);

  const scale = useMemo(
    () => computeResponsiveScale(size.width, size.height),
    [size.height, size.width],
  );

  useEffect(() => {
    const joinedText = textKey.split("\u0000").join(" ");
    const appearance = initialAppearanceRef.current;
    const material = new THREE.MeshPhongMaterial({
      color: new THREE.Color(appearance.color),
      specular: new THREE.Color(appearance.specular),
      shininess: appearance.shininess,
    });

    const glyphItems = buildGlyphGeometries(joinedText, {
      font,
      fontSize,
      depth,
      curveSegments,
      bevelSize,
      bevelThickness,
    });

    const created = glyphItems.map<OrbitGlyphData>(({ char, geometry }) => {
      const mesh = new THREE.Mesh(geometry, material);
      mesh.frustumCulled = false;
      return { char, mesh };
    });

    glyphDataRef.current = created;
    setGlyphs(created);

    return () => {
      glyphDataRef.current = [];
      for (const item of created) {
        item.mesh.geometry.dispose();
      }
      material.dispose();
    };
  }, [bevelSize, bevelThickness, curveSegments, depth, font, fontSize, textKey]);

  useEffect(() => {
    const first = glyphs[0];
    if (!first) {
      return;
    }

    const material = first.mesh.material;
    material.color.set(color);
    material.specular.set(specular);
    material.shininess = shininess;
  }, [color, glyphs, shininess, specular]);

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
        phaseRef.current = 0;
      },
      setProgress: (progress: number) => {
        phaseRef.current = THREE.MathUtils.clamp(progress, 0, 1) * Math.PI * 2;
      },
    }),
    [],
  );

  useFrame((_, delta) => {
    const items = glyphDataRef.current;
    if (items.length === 0) {
      return;
    }

    if (animationProgress !== undefined) {
      phaseRef.current = THREE.MathUtils.clamp(animationProgress, 0, 1) * Math.PI * 2;
    } else if (!shouldReduceMotion && isPlayingRef.current) {
      const slowdownFactor = isHoveredRef.current ? THREE.MathUtils.clamp(hoverSlowdown, 0, 1) : 1;
      phaseRef.current += delta * speed * slowdownFactor;
    }

    const activePhase =
      shouldReduceMotion && animationProgress === undefined ? 0 : phaseRef.current;

    for (let index = 0; index < items.length; index += 1) {
      const transform = computeGlyphOrbitTransform({
        index,
        total: items.length,
        radius,
        tilt,
        phase: activePhase,
        direction,
      });

      const mesh = items[index].mesh;
      mesh.position.set(transform.position[0], transform.position[1], transform.position[2]);
      mesh.rotation.set(transform.rotation[0], transform.rotation[1], transform.rotation[2]);
    }
  });

  return (
    <group
      scale={scale}
      onPointerOver={() => {
        isHoveredRef.current = true;
      }}
      onPointerOut={() => {
        isHoveredRef.current = false;
      }}
    >
      {glyphs.map((item, index) => (
        <primitive key={`${textKey}-${item.char}-${index}`} object={item.mesh} />
      ))}
    </group>
  );
});

export default OrbitText;

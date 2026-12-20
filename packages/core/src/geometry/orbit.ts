export type OrbitDirection = "clockwise" | "counterclockwise";

export type GlyphOrbitInput = {
  index: number;
  total: number;
  radius: number;
  tilt: number;
  phase: number;
  direction: OrbitDirection;
};

export type GlyphOrbitTransform = {
  position: [number, number, number];
  rotation: [number, number, number];
};

export function computeGlyphOrbitTransform({
  index,
  total,
  radius,
  tilt,
  phase,
  direction,
}: GlyphOrbitInput): GlyphOrbitTransform {
  if (total <= 0 || !Number.isFinite(radius)) {
    return {
      position: [0, 0, 0],
      rotation: [0, 0, 0],
    };
  }

  const sign = direction === "clockwise" ? 1 : -1;
  const stepAngle = (index / total) * Math.PI * 2;
  const angle = sign * (stepAngle + phase);

  const flatX = Math.sin(angle) * radius;
  const flatZ = Math.cos(angle) * radius;

  const cosTilt = Math.cos(tilt);
  const sinTilt = Math.sin(tilt);

  const y = flatZ * sinTilt;
  const z = flatZ * cosTilt;

  return {
    position: [flatX, y, z],
    rotation: [tilt * Math.cos(angle) * 0.25, angle, 0],
  };
}

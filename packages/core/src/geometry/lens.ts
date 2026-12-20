export type LensSweepPose = {
  x: number;
  y: number;
  tiltZ: number;
};

export function computeLensSweepPose(
  elapsedTime: number,
  sweepRange: number,
  reducedMotion: boolean,
): LensSweepPose {
  if (reducedMotion) {
    return { x: 0, y: 0, tiltZ: 0 };
  }

  const safeRange = Math.max(0, Number.isFinite(sweepRange) ? sweepRange : 140);
  const x = Math.sin(elapsedTime * 0.95) * safeRange;
  const y = Math.cos(elapsedTime * 1.35) * safeRange * 0.08;
  const tiltZ = Math.cos(elapsedTime * 0.95) * 0.14;
  return { x, y, tiltZ };
}

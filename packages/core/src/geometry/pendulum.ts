export type PendulumPose = {
  angle: number;
  bobX: number;
  bobY: number;
};

export function computePendulumPose(
  index: number,
  total: number,
  elapsedTime: number,
  rodLength: number,
  swingAmplitude: number,
  reducedMotion: boolean,
): PendulumPose {
  const safeL = Math.max(10, rodLength);
  if (reducedMotion) {
    return { angle: 0, bobX: 0, bobY: -safeL };
  }

  const safeTotal = Math.max(1, total);
  const phase = elapsedTime * 2.15 - (index / safeTotal) * Math.PI * 1.45;
  const angle = Math.sin(phase) * Math.max(0, Math.min(0.95, swingAmplitude));
  return {
    angle,
    bobX: Math.sin(angle) * safeL,
    bobY: -Math.cos(angle) * safeL,
  };
}

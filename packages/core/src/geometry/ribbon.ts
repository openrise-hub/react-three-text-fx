export type RibbonBandPose = {
  y: number;
  z: number;
  direction: 1 | -1;
  scrollSpeed: number;
  phaseOffset: number;
};

export function computeRibbonBandPoses(
  bandCount: number,
  spacing: number,
  baseSpeed: number,
): RibbonBandPose[] {
  const safeCount = Math.max(2, Math.min(8, Math.round(bandCount)));
  const safeSpacing = Math.max(12, spacing);
  const poses: RibbonBandPose[] = [];

  for (let i = 0; i < safeCount; i += 1) {
    const y = ((safeCount - 1) * 0.5 - i) * safeSpacing;
    const direction: 1 | -1 = i % 2 === 0 ? 1 : -1;
    poses.push({
      y,
      z: (i - (safeCount - 1) * 0.5) * -6,
      direction,
      scrollSpeed: baseSpeed * direction * (0.85 + (i % 3) * 0.14),
      phaseOffset: i * 1.15,
    });
  }

  return poses;
}

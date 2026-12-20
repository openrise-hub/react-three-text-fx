export function computeOrigamiFoldAngle(
  index: number,
  total: number,
  elapsedTime: number,
  foldStrength: number,
  reducedMotion: boolean,
): number {
  if (reducedMotion) {
    return 0;
  }

  const safeTotal = Math.max(1, total);
  const strength = Math.max(0, Math.min(1.5, foldStrength));
  const wave = 0.5 + 0.5 * Math.sin(elapsedTime * 1.9 - (index / safeTotal) * Math.PI * 1.8);
  return Math.min(Math.PI * 0.48, wave * strength * Math.PI * 0.42);
}

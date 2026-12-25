export function computeSlitScanPhase(uvY: number, elapsedTime: number, slitDelay: number): number {
  const safeY = Number.isFinite(uvY) ? uvY : 0.5;
  const safeTime = Number.isFinite(elapsedTime) ? elapsedTime : 0;
  const safeDelay = Number.isFinite(slitDelay) ? slitDelay : 1.6;
  return safeTime - (safeY - 0.5) * safeDelay;
}

export function computeSlitScanWave(
  uvX: number,
  uvY: number,
  elapsedTime: number,
  waveAmplitude: number,
): number {
  const safeAmp = Number.isFinite(waveAmplitude) ? waveAmplitude : 14;
  return Math.sin(uvY * Math.PI * 2 + elapsedTime * 1.4) * Math.cos(uvX * Math.PI) * safeAmp;
}

export type ElasticGlyphScale = {
  sx: number;
  sy: number;
  sz: number;
  offsetY: number;
};

export function computeElasticGlyphScale(
  index: number,
  total: number,
  elapsedTime: number,
  elasticity: number,
  reducedMotion: boolean,
): ElasticGlyphScale {
  if (reducedMotion) {
    return { sx: 1, sy: 1, sz: 1, offsetY: 0 };
  }

  const safeTotal = Math.max(1, total);
  const strength = Math.max(0, Math.min(0.65, elasticity));
  const phase = elapsedTime * 3.1 - (index / safeTotal) * Math.PI * 1.65;
  const wave = Math.sin(phase);
  const sy = Math.max(0.45, 1 + wave * strength);
  const radial = 1 / Math.sqrt(sy);
  const offsetY = Math.max(0, wave) * strength * 46;
  return { sx: radial, sy, sz: radial, offsetY };
}

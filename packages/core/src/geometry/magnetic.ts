import { computeLineYOffset } from "./text";

export type MeasuredGlyph = {
  char: string;
  width: number;
};

export type PositionedGlyph = {
  char: string;
  baseX: number;
  baseY: number;
  glyphIndex: number;
};

export type GlyphLayoutOptions = {
  fontSize: number;
  letterSpacing: number;
};

export type GlyphSpringState = {
  dx: number;
  dy: number;
  dz: number;
  rx: number;
  ry: number;
  vx: number;
  vy: number;
  vz: number;
  vrx: number;
  vry: number;
};

export type MagneticSpringParams = {
  repelRadius: number;
  repelStrength: number;
  springStiffness: number;
  springDamping: number;
  waveTilt: number;
};

export function createInitialGlyphSpringState(): GlyphSpringState {
  return {
    dx: 0,
    dy: 0,
    dz: 0,
    rx: 0,
    ry: 0,
    vx: 0,
    vy: 0,
    vz: 0,
    vrx: 0,
    vry: 0,
  };
}

export function computeGlyphLinePositions(
  lines: MeasuredGlyph[][],
  options: GlyphLayoutOptions,
): PositionedGlyph[] {
  const lineHeight = options.fontSize * 1.3;
  const spacing = Number.isFinite(options.letterSpacing) ? options.letterSpacing : 0;
  const positioned: PositionedGlyph[] = [];
  let glyphIndex = 0;

  lines.forEach((line, lineIndex) => {
    if (line.length === 0) {
      return;
    }

    const totalWidth =
      line.reduce((acc, item) => acc + Math.max(4, item.width), 0) +
      Math.max(0, line.length - 1) * spacing;
    let cursorX = -totalWidth * 0.5;
    const baseY = computeLineYOffset(lineIndex, lines.length, lineHeight);

    for (const item of line) {
      const safeWidth = Math.max(4, item.width);
      const centerX = cursorX + safeWidth * 0.5;
      if (item.char.trim().length > 0) {
        positioned.push({
          char: item.char,
          baseX: centerX,
          baseY,
          glyphIndex,
        });
        glyphIndex += 1;
      }
      cursorX += safeWidth + spacing;
    }
  });

  return positioned;
}

export function stepMagneticGlyphSpring(
  state: GlyphSpringState,
  basePos: readonly [number, number, number],
  pointer: readonly [number, number, number],
  isHovering: boolean,
  params: MagneticSpringParams,
  dt: number,
  reducedMotion: boolean,
): void {
  if (reducedMotion) {
    state.dx = 0;
    state.dy = 0;
    state.dz = 0;
    state.rx = 0;
    state.ry = 0;
    state.vx = 0;
    state.vy = 0;
    state.vz = 0;
    state.vrx = 0;
    state.vry = 0;
    return;
  }

  const safeDt = Math.min(0.05, Math.max(0.001, dt));
  const stiffness = Math.max(10, params.springStiffness);
  const damping = Math.max(1, params.springDamping);

  let targetDx = 0;
  let targetDy = 0;
  let targetDz = 0;
  let targetRx = 0;
  let targetRy = 0;

  if (isHovering && params.repelRadius > 0) {
    const diffX = basePos[0] - pointer[0];
    const diffY = basePos[1] - pointer[1];
    const dist = Math.hypot(diffX, diffY);
    if (dist < params.repelRadius) {
      const falloff = 1 - dist / params.repelRadius;
      const eased = falloff * falloff;
      const nx = dist > 0.0001 ? diffX / dist : -1;
      const ny = dist > 0.0001 ? diffY / dist : 0;

      targetDx = nx * params.repelStrength * eased;
      targetDy = ny * params.repelStrength * 0.6 * eased;
      targetDz = params.repelStrength * 0.85 * eased;
      targetRx = ny * params.waveTilt * 1.4 * eased;
      targetRy = -nx * params.waveTilt * 1.4 * eased;
    }
  }

  const ax = (targetDx - state.dx) * stiffness - state.vx * damping;
  const ay = (targetDy - state.dy) * stiffness - state.vy * damping;
  const az = (targetDz - state.dz) * stiffness - state.vz * damping;
  const arx = (targetRx - state.rx) * stiffness - state.vrx * damping;
  const ary = (targetRy - state.ry) * stiffness - state.vry * damping;

  state.vx += ax * safeDt;
  state.vy += ay * safeDt;
  state.vz += az * safeDt;
  state.vrx += arx * safeDt;
  state.vry += ary * safeDt;

  state.dx += state.vx * safeDt;
  state.dy += state.vy * safeDt;
  state.dz += state.vz * safeDt;
  state.rx += state.vrx * safeDt;
  state.ry += state.vry * safeDt;
}

export function computeDominoFlipRotation(
  glyphIndex: number,
  totalGlyphs: number,
  progress: number,
): number {
  const safeTotal = Math.max(1, totalGlyphs);
  const clamped = Math.max(0, Math.min(1, progress));
  if (clamped <= 0 || clamped >= 1) {
    return 0;
  }

  const phaseOffset = (glyphIndex / safeTotal) * 0.55;
  const local = (clamped - phaseOffset) / 0.45;
  if (local <= 0 || local >= 1) {
    return 0;
  }

  return Math.sin(local * Math.PI) * Math.PI;
}

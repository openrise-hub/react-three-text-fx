import * as THREE from "three";

export type ClockworkGearSpec = {
  x: number;
  y: number;
  z: number;
  teeth: number;
  pitchRadius: number;
  toothDepth: number;
  boreRadius: number;
  speedRatio: number;
  phaseOffset: number;
  isAccent: boolean;
};

export function buildSpurGearShape(
  teeth: number,
  pitchRadius: number,
  toothDepth: number,
  boreRadius: number,
): THREE.Shape {
  const safeTeeth = Math.max(6, Math.min(48, Math.round(Number.isFinite(teeth) ? teeth : 14)));
  const safeRadius = Number.isFinite(pitchRadius) && pitchRadius > 8 ? pitchRadius : 40;
  const safeDepth = Number.isFinite(toothDepth) && toothDepth > 1 ? toothDepth : 6;
  const safeBore = Math.max(
    2,
    Math.min(safeRadius * 0.48, Number.isFinite(boreRadius) ? boreRadius : 12),
  );

  const innerR = Math.max(safeBore + 3, safeRadius - safeDepth * 0.5);
  const outerR = safeRadius + safeDepth * 0.5;
  const step = (Math.PI * 2) / safeTeeth;
  const shape = new THREE.Shape();

  for (let i = 0; i < safeTeeth; i += 1) {
    const a0 = i * step;
    const a1 = a0 + step * 0.22;
    const a2 = a0 + step * 0.42;
    const a3 = a0 + step * 0.64;

    const p0x = Math.cos(a0) * innerR;
    const p0y = Math.sin(a0) * innerR;
    if (i === 0) {
      shape.moveTo(p0x, p0y);
    } else {
      shape.lineTo(p0x, p0y);
    }
    shape.lineTo(Math.cos(a1) * outerR, Math.sin(a1) * outerR);
    shape.lineTo(Math.cos(a2) * outerR, Math.sin(a2) * outerR);
    shape.lineTo(Math.cos(a3) * innerR, Math.sin(a3) * innerR);
  }
  shape.closePath();

  const hole = new THREE.Path();
  hole.absarc(0, 0, safeBore, 0, Math.PI * 2, true);
  shape.holes.push(hole);
  return shape;
}

export function buildClockworkGearLayout(
  spanWidth: number,
  gearCount: number,
): ClockworkGearSpec[] {
  const safeCount = Math.max(
    2,
    Math.min(8, Math.round(Number.isFinite(gearCount) ? gearCount : 5)),
  );
  const safeWidth = Number.isFinite(spanWidth) && spanWidth > 80 ? spanWidth : 340;
  const moduleSize = Math.max(4.5, Math.min(9.5, safeWidth / (safeCount * 10)));

  const toothSeq = [16, 12, 18, 10, 14, 12, 16, 10];
  const gears: ClockworkGearSpec[] = [];
  const startX = -safeWidth * 0.36;

  for (let i = 0; i < safeCount; i += 1) {
    const teeth = toothSeq[i % toothSeq.length];
    const pitchRadius = teeth * moduleSize * 0.5;
    const toothDepth = moduleSize * 0.85;
    const boreRadius = Math.max(5, pitchRadius * 0.32);

    if (i === 0) {
      gears.push({
        x: startX,
        y: 8,
        z: -24,
        teeth,
        pitchRadius,
        toothDepth,
        boreRadius,
        speedRatio: 1,
        phaseOffset: 0,
        isAccent: false,
      });
    } else {
      const prev = gears[i - 1];
      const meshDist = prev.pitchRadius + pitchRadius;
      const angle = i % 2 === 1 ? -0.35 : 0.35;
      const speedRatio = (-prev.speedRatio * prev.teeth) / teeth;
      gears.push({
        x: prev.x + Math.cos(angle) * meshDist,
        y: prev.y + Math.sin(angle) * meshDist,
        z: -24 - (i % 2) * 3,
        teeth,
        pitchRadius,
        toothDepth,
        boreRadius,
        speedRatio,
        phaseOffset: (Math.PI / teeth) * (i % 2),
        isAccent: i % 2 === 1,
      });
    }
  }

  let minX = Number.POSITIVE_INFINITY;
  let maxX = Number.NEGATIVE_INFINITY;
  for (const gear of gears) {
    minX = Math.min(minX, gear.x);
    maxX = Math.max(maxX, gear.x);
  }
  const offsetX = (minX + maxX) * 0.5;
  for (const gear of gears) {
    gear.x -= offsetX;
  }

  return gears;
}

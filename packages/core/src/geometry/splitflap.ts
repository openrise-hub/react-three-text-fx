import * as THREE from "three";

export const SPLIT_FLAP_CHARSET = " ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789-";

export type SplitFlapState = {
  currentChar: string;
  nextChar: string;
  flapAngle: number;
};

export function computeSplitFlapState(
  targetChar: string,
  elapsedTime: number,
  slotIndex: number,
  charset: string,
  reducedMotion: boolean,
): SplitFlapState {
  const safeSet = charset.length > 0 ? charset : SPLIT_FLAP_CHARSET;
  const upper = targetChar.toUpperCase();
  const normalized = safeSet.includes(upper) ? upper : " ";

  if (reducedMotion) {
    return { currentChar: normalized, nextChar: normalized, flapAngle: 0 };
  }

  const targetIdx = safeSet.indexOf(normalized);
  const settleTime = 0.65 + slotIndex * 0.22;
  const cycle = elapsedTime % 4.5;

  if (cycle >= settleTime) {
    return { currentChar: normalized, nextChar: normalized, flapAngle: 0 };
  }

  const stepRate = 10;
  const rawStep = cycle * stepRate + slotIndex * 3;
  const stepIdx = Math.floor(rawStep);
  const frac = rawStep - stepIdx;
  const currIdx = (targetIdx + stepIdx + 1) % safeSet.length;
  const nextIdx = (currIdx + 1) % safeSet.length;

  return {
    currentChar: safeSet[currIdx] ?? normalized,
    nextChar: safeSet[nextIdx] ?? normalized,
    flapAngle: frac * Math.PI,
  };
}

export function createSplitFlapAtlasTexture(
  charset: string,
  color: THREE.ColorRepresentation,
  plateColor: THREE.ColorRepresentation,
): THREE.CanvasTexture | null {
  if (typeof document === "undefined") {
    return null;
  }

  const safeSet = charset.length > 0 ? charset : SPLIT_FLAP_CHARSET;
  const cellW = 64;
  const cellH = 96;
  const canvas = document.createElement("canvas");
  canvas.width = cellW * safeSet.length;
  canvas.height = cellH;
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    return null;
  }

  const bg = new THREE.Color(plateColor);
  const fg = new THREE.Color(color);
  for (let i = 0; i < safeSet.length; i += 1) {
    const x = i * cellW;
    ctx.fillStyle = `#${bg.getHexString()}`;
    ctx.fillRect(x, 0, cellW, cellH);

    ctx.fillStyle = `#${fg.getHexString()}`;
    ctx.font = "900 66px ui-monospace, SFMono-Regular, Menlo, monospace";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(safeSet[i], x + cellW * 0.5, cellH * 0.53);

    ctx.fillStyle = "rgba(0,0,0,0.65)";
    ctx.fillRect(x, cellH * 0.5 - 2, cellW, 4);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.minFilter = THREE.LinearFilter;
  texture.magFilter = THREE.LinearFilter;
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
}

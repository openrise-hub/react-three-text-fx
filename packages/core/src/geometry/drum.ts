import * as THREE from "three";

export const DRUM_ALPHABET = " ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";

export function computeDrumAngle(
  targetChar: string,
  slotIndex: number,
  totalSlots: number,
  progress: number,
  reducedMotion: boolean,
): number {
  const upper = targetChar.toUpperCase();
  const idx = DRUM_ALPHABET.includes(upper) ? DRUM_ALPHABET.indexOf(upper) : 0;
  const targetAngle = (idx / DRUM_ALPHABET.length) * Math.PI * 2;

  if (reducedMotion || progress >= 1) {
    return targetAngle;
  }

  const safeTotal = Math.max(1, totalSlots);
  const clamped = Math.max(0, progress);
  const stagger = (slotIndex / safeTotal) * 0.25;
  const local = Math.max(0, Math.min(1, (clamped - stagger) / Math.max(0.25, 1 - stagger)));
  const eased = 1 - (1 - local) ** 3;
  const spins = (2 + (slotIndex % 3)) * Math.PI * 2;
  return spins * (1 - eased) + targetAngle;
}

export function createDrumAlphabetTexture(
  color: THREE.ColorRepresentation,
  drumColor: THREE.ColorRepresentation,
): THREE.CanvasTexture | null {
  if (typeof document === "undefined") {
    return null;
  }

  const width = 1024;
  const height = 128;
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    return null;
  }

  const bg = new THREE.Color(drumColor);
  const fg = new THREE.Color(color);
  ctx.fillStyle = `#${bg.getHexString()}`;
  ctx.fillRect(0, 0, width, height);

  const cellW = width / DRUM_ALPHABET.length;
  ctx.fillStyle = `#${fg.getHexString()}`;
  ctx.font = "900 44px ui-monospace, SFMono-Regular, Menlo, monospace";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  for (let i = 0; i < DRUM_ALPHABET.length; i += 1) {
    ctx.fillText(DRUM_ALPHABET[i], i * cellW + cellW * 0.5, height * 0.52);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.anisotropy = 8;
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
}

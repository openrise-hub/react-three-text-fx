import * as THREE from "three";

export type KineticManifoldShape = "torusKnot" | "cylinder" | "torus";

export type KineticRepeat = {
  repeatX: number;
  repeatY: number;
};

export type KineticTextCanvasOptions = {
  text: string;
  color: THREE.ColorRepresentation;
  backgroundColor: THREE.ColorRepresentation;
  fontFamily: string;
  rows: number;
};

export function createKineticManifoldGeometry(
  shape: KineticManifoldShape,
  radius: number,
  tube: number,
): THREE.BufferGeometry {
  const safeRadius = Number.isFinite(radius) ? Math.max(20, radius) : 95;
  const safeTube = Number.isFinite(tube) ? Math.max(6, tube) : 32;

  if (shape === "cylinder") {
    return new THREE.CylinderGeometry(
      safeRadius * 1.15,
      safeRadius * 1.15,
      safeRadius * 1.35,
      96,
      24,
      true,
    );
  }

  if (shape === "torus") {
    return new THREE.TorusGeometry(safeRadius * 1.1, safeTube * 1.1, 40, 128);
  }

  return new THREE.TorusKnotGeometry(safeRadius, safeTube, 180, 32, 2, 3);
}

export function computeKineticRepeat(shape: KineticManifoldShape, rows: number): KineticRepeat {
  const safeRows = Math.max(1, Math.min(8, Math.round(Number.isFinite(rows) ? rows : 4)));

  if (shape === "cylinder") {
    return {
      repeatX: 2,
      repeatY: safeRows,
    };
  }

  if (shape === "torus") {
    return {
      repeatX: 4,
      repeatY: Math.max(2, Math.round(safeRows * 0.75)),
    };
  }

  return {
    repeatX: 6,
    repeatY: Math.max(1, Math.round(safeRows * 0.5)),
  };
}

export function createKineticTextCanvas(
  options: KineticTextCanvasOptions,
): THREE.CanvasTexture | null {
  if (typeof document === "undefined") {
    return null;
  }

  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 512;

  const ctx = canvas.getContext("2d");
  if (!ctx) {
    return null;
  }

  const bgColor = new THREE.Color(options.backgroundColor);
  const fgColor = new THREE.Color(options.color);
  ctx.fillStyle = `#${bgColor.getHexString()}`;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  const label = options.text.trim().toUpperCase() || "TEXT FX";
  const fontStack = options.fontFamily.trim() || "sans-serif";
  const safeRows = Math.max(1, Math.min(4, Math.round(options.rows * 0.5)));
  const rowHeight = canvas.height / safeRows;
  const fontSize = Math.floor(rowHeight * 0.64);

  ctx.fillStyle = `#${fgColor.getHexString()}`;
  ctx.font = `900 ${fontSize}px ${fontStack}`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  for (let row = 0; row < safeRows; row += 1) {
    const y = row * rowHeight + rowHeight * 0.5;
    const xShift = row % 2 === 1 ? canvas.width * 0.25 : 0;
    const phrase = `${label}  ·  ${label}  ·  ${label}`;
    ctx.fillText(phrase, canvas.width * 0.5 + xShift, y);
    if (xShift > 0) {
      ctx.fillText(phrase, -canvas.width * 0.5 + xShift, y);
    }
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.anisotropy = 8;
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
}

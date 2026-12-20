import type * as THREE from "three";

export function sampleHeightmapFromLuma(
  pixels: Uint8ClampedArray,
  width: number,
  height: number,
): Float32Array {
  const count = Math.max(0, width * height);
  const heights = new Float32Array(count);

  for (let i = 0; i < count; i += 1) {
    const o = i * 4;
    const r = pixels[o] ?? 0;
    const g = pixels[o + 1] ?? 0;
    const b = pixels[o + 2] ?? 0;
    heights[i] = Math.max(0, Math.min(1, (0.299 * r + 0.587 * g + 0.114 * b) / 255));
  }

  return heights;
}

export function applyTerrainRelief(
  geometry: THREE.BufferGeometry,
  heights: Float32Array,
  amplitude: number,
  waveFactor: number,
  reducedMotion: boolean,
): void {
  const posAttr = geometry.getAttribute("position") as THREE.BufferAttribute;
  const count = Math.min(posAttr.count, heights.length);
  const amp = Math.max(0, amplitude);
  const pulse = reducedMotion ? 1 : 0.72 + 0.28 * waveFactor;

  for (let i = 0; i < count; i += 1) {
    posAttr.setZ(i, heights[i] * amp * pulse);
  }
  posAttr.needsUpdate = true;
  geometry.computeVertexNormals();
}

export function buildTerrainHeightmapFromText(
  text: string,
  cols: number,
  rows: number,
): Float32Array {
  const safeCols = Math.max(2, Math.round(cols));
  const safeRows = Math.max(2, Math.round(rows));
  if (typeof document === "undefined") {
    return new Float32Array(safeCols * safeRows);
  }

  const canvas = document.createElement("canvas");
  canvas.width = safeCols;
  canvas.height = safeRows;
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    return new Float32Array(safeCols * safeRows);
  }

  ctx.fillStyle = "#000000";
  ctx.fillRect(0, 0, safeCols, safeRows);

  const label = text.trim().toUpperCase() || "RELIEF";
  const fontSize = Math.floor(
    Math.min(safeRows * 0.58, (safeCols * 1.45) / Math.max(3, label.length)),
  );
  ctx.fillStyle = "#ffffff";
  ctx.font = `900 ${Math.max(10, fontSize)}px sans-serif`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.filter = "blur(1.2px)";
  ctx.fillText(label, safeCols * 0.5, safeRows * 0.52);

  const data = ctx.getImageData(0, 0, safeCols, safeRows).data;
  return sampleHeightmapFromLuma(data, safeCols, safeRows);
}

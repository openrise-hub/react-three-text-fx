import * as THREE from "three";

export type LenticularTextureOptions = {
  text: string;
  color: THREE.ColorRepresentation;
  backgroundColor: THREE.ColorRepresentation;
  fontFamily: string;
};

export function buildLenticularSlatGeometry(
  slatCount: number,
  width: number,
  height: number,
  slatDepth: number,
): THREE.BufferGeometry {
  const safeCount = Math.max(
    4,
    Math.min(96, Math.round(Number.isFinite(slatCount) ? slatCount : 24)),
  );
  const safeWidth = Number.isFinite(width) && width > 10 ? width : 360;
  const safeHeight = Number.isFinite(height) && height > 10 ? height : 140;
  const safeDepth = Number.isFinite(slatDepth) && slatDepth > 0 ? slatDepth : 14;

  const slatWidth = safeWidth / safeCount;
  const halfW = safeWidth * 0.5;
  const halfH = safeHeight * 0.5;
  const halfSlat = slatWidth * 0.5;

  const verticesPerSlat = 12;
  const totalVertices = safeCount * verticesPerSlat;
  const positions = new Float32Array(totalVertices * 3);
  const uvs = new Float32Array(totalVertices * 2);
  const faceSides = new Float32Array(totalVertices);

  const pushVertex = (
    cursor: number,
    x: number,
    y: number,
    z: number,
    u: number,
    v: number,
    side: number,
  ) => {
    const p = cursor * 3;
    positions[p] = x;
    positions[p + 1] = y;
    positions[p + 2] = z;
    const t = cursor * 2;
    uvs[t] = u;
    uvs[t + 1] = v;
    faceSides[cursor] = side;
  };

  let cursor = 0;
  for (let i = 0; i < safeCount; i += 1) {
    const x0 = -halfW + i * slatWidth;
    const xMid = x0 + halfSlat;
    const x1 = x0 + slatWidth;

    const u0 = i / safeCount;
    const u1 = (i + 1) / safeCount;

    pushVertex(cursor, x0, -halfH, 0, u0, 0, 0);
    cursor += 1;
    pushVertex(cursor, xMid, -halfH, safeDepth, u1, 0, 0);
    cursor += 1;
    pushVertex(cursor, xMid, halfH, safeDepth, u1, 1, 0);
    cursor += 1;

    pushVertex(cursor, x0, -halfH, 0, u0, 0, 0);
    cursor += 1;
    pushVertex(cursor, xMid, halfH, safeDepth, u1, 1, 0);
    cursor += 1;
    pushVertex(cursor, x0, halfH, 0, u0, 1, 0);
    cursor += 1;

    pushVertex(cursor, xMid, -halfH, safeDepth, u0, 0, 1);
    cursor += 1;
    pushVertex(cursor, x1, -halfH, 0, u1, 0, 1);
    cursor += 1;
    pushVertex(cursor, x1, halfH, 0, u1, 1, 1);
    cursor += 1;

    pushVertex(cursor, xMid, -halfH, safeDepth, u0, 0, 1);
    cursor += 1;
    pushVertex(cursor, x1, halfH, 0, u1, 1, 1);
    cursor += 1;
    pushVertex(cursor, xMid, halfH, safeDepth, u0, 1, 1);
    cursor += 1;
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute("uv", new THREE.BufferAttribute(uvs, 2));
  geometry.setAttribute("aFaceSide", new THREE.BufferAttribute(faceSides, 1));
  geometry.computeVertexNormals();
  geometry.computeBoundingBox();
  return geometry;
}

export function computeLenticularSweepAngle(
  elapsed: number,
  sweepAngle: number,
  isStatic: boolean,
): number {
  if (isStatic) {
    return -Math.abs(sweepAngle) * 0.65;
  }
  const safeSweep = Number.isFinite(sweepAngle) ? Math.max(0.1, Math.min(1.25, sweepAngle)) : 0.72;
  return Math.sin(elapsed) * safeSweep;
}

export function createLenticularCanvasTexture(
  options: LenticularTextureOptions,
): THREE.CanvasTexture | null {
  if (typeof document === "undefined") {
    return null;
  }

  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 384;

  const ctx = canvas.getContext("2d");
  if (!ctx) {
    return null;
  }

  const bgColor = new THREE.Color(options.backgroundColor);
  const fgColor = new THREE.Color(options.color);
  ctx.fillStyle = `#${bgColor.getHexString()}`;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.strokeStyle = `#${fgColor.getHexString()}`;
  ctx.globalAlpha = 0.22;
  ctx.lineWidth = 6;
  ctx.strokeRect(18, 18, canvas.width - 36, canvas.height - 36);
  ctx.globalAlpha = 1;

  const label = options.text.trim().toUpperCase() || "TEXT FX";
  const fontStack = options.fontFamily.trim() || "sans-serif";
  let fontSize = 210;
  ctx.font = `900 ${fontSize}px ${fontStack}`;
  const measured = ctx.measureText(label).width;
  const maxTextWidth = canvas.width * 0.86;
  if (measured > maxTextWidth && measured > 0) {
    fontSize = Math.max(48, Math.floor((fontSize * maxTextWidth) / measured));
    ctx.font = `900 ${fontSize}px ${fontStack}`;
  }

  ctx.fillStyle = `#${fgColor.getHexString()}`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(label, canvas.width * 0.5, canvas.height * 0.52);

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.ClampToEdgeWrapping;
  texture.wrapT = THREE.ClampToEdgeWrapping;
  texture.anisotropy = 8;
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
}

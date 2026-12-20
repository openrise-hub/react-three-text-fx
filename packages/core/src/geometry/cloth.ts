import * as THREE from "three";

export type ClothGridOptions = {
  width: number;
  height: number;
  segmentsX: number;
  segmentsY: number;
};

export type ClothConstraint = {
  a: number;
  b: number;
  restLength: number;
};

export type ClothSimulation = {
  cols: number;
  rows: number;
  posX: Float32Array;
  posY: Float32Array;
  posZ: Float32Array;
  prevX: Float32Array;
  prevY: Float32Array;
  prevZ: Float32Array;
  restX: Float32Array;
  restY: Float32Array;
  pinned: Uint8Array;
  constraints: ClothConstraint[];
};

export type ClothStepParams = {
  elapsedTime: number;
  windStrength: number;
  gravity: number;
  reducedMotion: boolean;
};

export type ClothTextureOptions = {
  text: string;
  color: THREE.ColorRepresentation;
  backgroundColor: THREE.ColorRepresentation;
  fontFamily: string;
};

export function createClothSimulation(options: ClothGridOptions): ClothSimulation {
  const segX = Math.max(4, Math.min(48, Math.round(options.segmentsX)));
  const segY = Math.max(4, Math.min(32, Math.round(options.segmentsY)));
  const cols = segX + 1;
  const rows = segY + 1;
  const count = cols * rows;

  const posX = new Float32Array(count);
  const posY = new Float32Array(count);
  const posZ = new Float32Array(count);
  const prevX = new Float32Array(count);
  const prevY = new Float32Array(count);
  const prevZ = new Float32Array(count);
  const restX = new Float32Array(count);
  const restY = new Float32Array(count);
  const pinned = new Uint8Array(count);

  const halfW = options.width * 0.5;
  const halfH = options.height * 0.5;

  for (let row = 0; row < rows; row += 1) {
    for (let col = 0; col < cols; col += 1) {
      const idx = row * cols + col;
      const u = col / segX;
      const v = row / segY;
      const x = u * options.width - halfW;
      const y = halfH - v * options.height;

      posX[idx] = x;
      posY[idx] = y;
      posZ[idx] = 0;
      prevX[idx] = x;
      prevY[idx] = y;
      prevZ[idx] = 0;
      restX[idx] = x;
      restY[idx] = y;

      if (row === 0 && (col === 0 || col === segX || col % 4 === 0)) {
        pinned[idx] = 1;
      }
    }
  }

  const constraints: ClothConstraint[] = [];
  const addConstraint = (a: number, b: number) => {
    const dx = restX[b] - restX[a];
    const dy = restY[b] - restY[a];
    constraints.push({ a, b, restLength: Math.hypot(dx, dy) });
  };

  for (let row = 0; row < rows; row += 1) {
    for (let col = 0; col < cols; col += 1) {
      const idx = row * cols + col;
      if (col < segX) {
        addConstraint(idx, idx + 1);
      }
      if (row < segY) {
        addConstraint(idx, idx + cols);
      }
      if (col < segX && row < segY) {
        addConstraint(idx, idx + cols + 1);
      }
    }
  }

  return { cols, rows, posX, posY, posZ, prevX, prevY, prevZ, restX, restY, pinned, constraints };
}

export function stepClothSimulation(
  sim: ClothSimulation,
  dt: number,
  params: ClothStepParams,
): void {
  const count = sim.posX.length;
  if (params.reducedMotion) {
    for (let i = 0; i < count; i += 1) {
      sim.posX[i] = sim.restX[i];
      sim.posY[i] = sim.restY[i];
      sim.posZ[i] = 0;
      sim.prevX[i] = sim.restX[i];
      sim.prevY[i] = sim.restY[i];
      sim.prevZ[i] = 0;
    }
    return;
  }

  const safeDt = Math.min(0.025, Math.max(0.004, dt));
  const dtSq = safeDt * safeDt * 18;
  const damping = 0.965;

  for (let i = 0; i < count; i += 1) {
    if (sim.pinned[i] === 1) {
      sim.posX[i] = sim.restX[i];
      sim.posY[i] = sim.restY[i];
      sim.posZ[i] = 0;
      continue;
    }

    const vx = (sim.posX[i] - sim.prevX[i]) * damping;
    const vy = (sim.posY[i] - sim.prevY[i]) * damping;
    const vz = (sim.posZ[i] - sim.prevZ[i]) * damping;

    sim.prevX[i] = sim.posX[i];
    sim.prevY[i] = sim.posY[i];
    sim.prevZ[i] = sim.posZ[i];

    const gust =
      Math.sin(params.elapsedTime * 2.2 + sim.restX[i] * 0.024 + sim.restY[i] * 0.018) * 0.65 +
      Math.cos(params.elapsedTime * 3.8 + sim.restX[i] * 0.04) * 0.35;
    const windZ = params.windStrength * (0.45 + gust);
    const windX = params.windStrength * 0.16 * Math.sin(params.elapsedTime * 1.4);

    sim.posX[i] += vx + windX * dtSq;
    sim.posY[i] += vy - params.gravity * dtSq;
    sim.posZ[i] += vz + windZ * dtSq;
  }

  for (let iter = 0; iter < 5; iter += 1) {
    for (let c = 0; c < sim.constraints.length; c += 1) {
      const constraint = sim.constraints[c];
      const a = constraint.a;
      const b = constraint.b;
      const dx = sim.posX[b] - sim.posX[a];
      const dy = sim.posY[b] - sim.posY[a];
      const dz = sim.posZ[b] - sim.posZ[a];
      const dist = Math.hypot(dx, dy, dz);
      if (dist < 1e-6) {
        continue;
      }

      const diff = (dist - constraint.restLength) / dist;
      const pinA = sim.pinned[a] === 1;
      const pinB = sim.pinned[b] === 1;

      if (pinA && pinB) {
        continue;
      }

      if (pinA) {
        sim.posX[b] -= dx * diff;
        sim.posY[b] -= dy * diff;
        sim.posZ[b] -= dz * diff;
      } else if (pinB) {
        sim.posX[a] += dx * diff;
        sim.posY[a] += dy * diff;
        sim.posZ[a] += dz * diff;
      } else {
        const halfDiff = diff * 0.5;
        sim.posX[a] += dx * halfDiff;
        sim.posY[a] += dy * halfDiff;
        sim.posZ[a] += dz * halfDiff;
        sim.posX[b] -= dx * halfDiff;
        sim.posY[b] -= dy * halfDiff;
        sim.posZ[b] -= dz * halfDiff;
      }
    }
  }
}

export function syncClothGeometry(sim: ClothSimulation, geometry: THREE.BufferGeometry): void {
  const posAttr = geometry.getAttribute("position") as THREE.BufferAttribute;
  const count = Math.min(posAttr.count, sim.posX.length);
  for (let i = 0; i < count; i += 1) {
    posAttr.setXYZ(i, sim.posX[i], sim.posY[i], sim.posZ[i]);
  }
  posAttr.needsUpdate = true;
  geometry.computeVertexNormals();
}

export function createClothBannerTexture(options: ClothTextureOptions): THREE.CanvasTexture | null {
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

  const bg = new THREE.Color(options.backgroundColor);
  const fg = new THREE.Color(options.color);
  ctx.fillStyle = `#${bg.getHexString()}`;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.strokeStyle = `#${fg.getHexString()}`;
  ctx.lineWidth = 14;
  ctx.strokeRect(22, 22, canvas.width - 44, canvas.height - 44);

  const label = options.text.trim().toUpperCase() || "TEXT FX";
  const fontStack = options.fontFamily.trim() || "sans-serif";
  const fontSize = label.length > 10 ? 112 : label.length > 6 ? 148 : 196;

  ctx.fillStyle = `#${fg.getHexString()}`;
  ctx.font = `900 ${fontSize}px ${fontStack}`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(label, canvas.width * 0.5, canvas.height * 0.52);

  const texture = new THREE.CanvasTexture(canvas);
  texture.anisotropy = 8;
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
}

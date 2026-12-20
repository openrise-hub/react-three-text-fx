export type DropBodySpec = {
  baseX: number;
  baseY: number;
  radius: number;
};

export type DropBody = {
  baseX: number;
  baseY: number;
  radius: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  rz: number;
  vrz: number;
  seed: number;
};

export type DropStepParams = {
  gravity: number;
  restitution: number;
  floorY: number;
  reducedMotion: boolean;
};

function seededUnit(index: number): number {
  const raw = Math.sin(index * 23.141 + 91.73) * 43758.5453;
  return raw - Math.floor(raw);
}

export function createDropBodies(specs: DropBodySpec[], dropHeight: number): DropBody[] {
  return specs.map((spec, index) => {
    const seed = seededUnit(index + 1);
    const staggerY = seed * Math.max(0, dropHeight * 0.65);
    return {
      baseX: spec.baseX,
      baseY: spec.baseY,
      radius: Math.max(4, spec.radius),
      x: spec.baseX,
      y: spec.baseY + Math.max(0, dropHeight) + staggerY,
      vx: (seed - 0.5) * 28,
      vy: 0,
      rz: (seed - 0.5) * 0.9,
      vrz: (seed - 0.5) * 2.8,
      seed,
    };
  });
}

export function launchDropBodies(bodies: DropBody[], impulse: number): void {
  const safeImpulse = Math.max(40, impulse);
  for (let i = 0; i < bodies.length; i += 1) {
    const body = bodies[i];
    const jitter = body.seed - 0.5;
    body.vy = safeImpulse * (0.75 + 0.5 * body.seed);
    body.vx = jitter * 120;
    body.vrz = jitter * 5.2;
  }
}

export function stepDropBodies(bodies: DropBody[], dt: number, params: DropStepParams): void {
  const safeDt = Math.min(0.033, Math.max(0.001, dt));
  const bounce = Math.max(0.05, Math.min(0.92, params.restitution));

  for (let i = 0; i < bodies.length; i += 1) {
    const body = bodies[i];
    if (params.reducedMotion) {
      body.x = body.baseX;
      body.y = body.baseY;
      body.vx = 0;
      body.vy = 0;
      body.rz = 0;
      body.vrz = 0;
      continue;
    }

    body.vy -= params.gravity * safeDt;
    body.x += body.vx * safeDt;
    body.y += body.vy * safeDt;
    body.rz += body.vrz * safeDt;

    const minY = params.floorY + body.radius;
    if (body.y < minY) {
      body.y = minY;
      if (Math.abs(body.vy) > 12) {
        body.vy = -body.vy * bounce;
      } else {
        body.vy = 0;
      }
      body.vx *= 0.86;
      body.vrz *= 0.78;
      body.rz *= 0.92;
    }
  }

  for (let i = 0; i < bodies.length; i += 1) {
    for (let j = i + 1; j < bodies.length; j += 1) {
      const a = bodies[i];
      const b = bodies[j];
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const minDist = a.radius + b.radius;
      const dist = Math.hypot(dx, dy);
      if (dist >= minDist) {
        continue;
      }

      const nx = dist > 1e-4 ? dx / dist : 1;
      const ny = dist > 1e-4 ? dy / dist : 0;
      const overlap = (minDist - dist) * 0.5;
      a.x -= nx * overlap;
      a.y -= ny * overlap;
      b.x += nx * overlap;
      b.y += ny * overlap;

      const rvx = b.vx - a.vx;
      const rvy = b.vy - a.vy;
      const velAlongNormal = rvx * nx + rvy * ny;
      if (velAlongNormal < 0) {
        const jImpulse = -(1 + bounce * 0.65) * velAlongNormal * 0.5;
        a.vx -= jImpulse * nx;
        a.vy -= jImpulse * ny;
        b.vx += jImpulse * nx;
        b.vy += jImpulse * ny;
      }
    }
  }
}

export function computeDropProgressPose(
  progress: number,
  baseX: number,
  baseY: number,
  dropHeight: number,
  floorY: number,
  radius: number,
): { x: number; y: number; rz: number } {
  const t = Math.max(0, Math.min(1, progress));
  const minY = floorY + radius;
  const startY = baseY + Math.max(0, dropHeight);
  const eased = t < 0.7 ? (t / 0.7) * (t / 0.7) : 1 - Math.sin(((t - 0.7) / 0.3) * Math.PI) * 0.16;
  const y = Math.max(minY, startY + (minY - startY) * eased);
  return {
    x: baseX,
    y,
    rz: Math.sin(t * Math.PI) * 0.25,
  };
}

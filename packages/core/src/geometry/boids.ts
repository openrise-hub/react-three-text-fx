import * as THREE from "three";

export type BoidAgent = {
  px: number;
  py: number;
  pz: number;
  vx: number;
  vy: number;
  vz: number;
  tx: number;
  ty: number;
  tz: number;
  seed: number;
};

export type BoidStepParams = {
  elapsedTime: number;
  gatherFactor: number;
  turbulence: number;
  repelRadius: number;
  isHovering: boolean;
  pointerX: number;
  pointerY: number;
  pointerZ: number;
  reducedMotion: boolean;
};

function seededUnit(index: number): number {
  const raw = Math.sin(index * 17.131 + 53.719) * 43758.5453;
  return raw - Math.floor(raw);
}

export function createDartGeometry(size: number): THREE.BufferGeometry {
  const s = Math.max(1, size);
  const vertices = new Float32Array([
    0,
    0,
    s * 1.45,
    -s * 0.72,
    s * 0.14,
    -s * 0.9,
    0,
    -s * 0.28,
    -s * 0.65,
    0,
    0,
    s * 1.45,
    0,
    -s * 0.28,
    -s * 0.65,
    s * 0.72,
    s * 0.14,
    -s * 0.9,
    0,
    0,
    s * 1.45,
    s * 0.72,
    s * 0.14,
    -s * 0.9,
    -s * 0.72,
    s * 0.14,
    -s * 0.9,
  ]);

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(vertices, 3));
  geometry.computeVertexNormals();
  return geometry;
}

export function createBoidAgents(targets: Float32Array, scatterRadius: number): BoidAgent[] {
  const count = Math.floor(targets.length / 3);
  const radius = Math.max(10, scatterRadius);
  const agents: BoidAgent[] = [];

  for (let i = 0; i < count; i += 1) {
    const seed = seededUnit(i + 1);
    const angleA = seed * Math.PI * 2;
    const angleB = seededUnit(i + 101) * Math.PI - Math.PI * 0.5;
    const dist = radius * (0.45 + 0.55 * seededUnit(i + 203));
    const tx = targets[i * 3];
    const ty = targets[i * 3 + 1];
    const tz = targets[i * 3 + 2];

    agents.push({
      px: tx + Math.cos(angleA) * Math.cos(angleB) * dist,
      py: ty + Math.sin(angleB) * dist,
      pz: tz + Math.sin(angleA) * Math.cos(angleB) * dist,
      vx: 0,
      vy: 0,
      vz: 0,
      tx,
      ty,
      tz,
      seed,
    });
  }

  return agents;
}

export function stepBoidAgents(agents: BoidAgent[], dt: number, params: BoidStepParams): void {
  const safeDt = Math.min(0.04, Math.max(0.001, dt));
  const gather = Math.max(0, Math.min(1, params.gatherFactor));

  for (let i = 0; i < agents.length; i += 1) {
    const agent = agents[i];
    if (params.reducedMotion) {
      agent.px = agent.tx;
      agent.py = agent.ty;
      agent.pz = agent.tz;
      agent.vx = 0;
      agent.vy = 0;
      agent.vz = 1;
      continue;
    }

    const dx = agent.tx - agent.px;
    const dy = agent.ty - agent.py;
    const dz = agent.tz - agent.pz;

    let ax = dx * 8.5 * gather;
    let ay = dy * 8.5 * gather;
    let az = dz * 8.5 * gather;

    const curlPhase = params.elapsedTime * 1.45 + agent.seed * 6.28318;
    ax += Math.sin(curlPhase + agent.py * 0.025) * params.turbulence * 4.2;
    ay += Math.cos(curlPhase * 0.9 + agent.px * 0.025) * params.turbulence * 4.2;
    az += Math.sin(curlPhase * 1.2 + agent.pz * 0.03) * params.turbulence * 3.1;

    if (params.isHovering && params.repelRadius > 0) {
      const rx = agent.px - params.pointerX;
      const ry = agent.py - params.pointerY;
      const rz = agent.pz - params.pointerZ;
      const dist = Math.hypot(rx, ry, rz);
      if (dist < params.repelRadius) {
        const push = (1 - dist / params.repelRadius) * 680;
        const inv = dist > 0.001 ? 1 / dist : 1;
        ax += (dist > 0.001 ? rx * inv : 1) * push;
        ay += (dist > 0.001 ? ry * inv : 0) * push;
        az += (dist > 0.001 ? rz * inv : 0.4) * push;
      }
    }

    agent.vx = (agent.vx + ax * safeDt) * 0.88;
    agent.vy = (agent.vy + ay * safeDt) * 0.88;
    agent.vz = (agent.vz + az * safeDt) * 0.88;

    agent.px += agent.vx * safeDt;
    agent.py += agent.vy * safeDt;
    agent.pz += agent.vz * safeDt;
  }
}

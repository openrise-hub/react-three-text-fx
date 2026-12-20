import * as THREE from "three";

export type TessellateOptions = {
  maxEdgeLength: number;
  maxIterations?: number;
  maxTriangles?: number;
};

type Vec3 = [number, number, number];

function edgeLengthSq(a: Vec3, b: Vec3): number {
  const dx = a[0] - b[0];
  const dy = a[1] - b[1];
  const dz = a[2] - b[2];
  return dx * dx + dy * dy + dz * dz;
}

function midpoint(a: Vec3, b: Vec3): Vec3 {
  return [(a[0] + b[0]) * 0.5, (a[1] + b[1]) * 0.5, (a[2] + b[2]) * 0.5];
}

function pushTriangle(out: number[], a: Vec3, b: Vec3, c: Vec3): void {
  out.push(a[0], a[1], a[2], b[0], b[1], b[2], c[0], c[1], c[2]);
}

export function tessellateGeometry(
  sourceGeometry: THREE.BufferGeometry,
  options: TessellateOptions,
): THREE.BufferGeometry {
  const geometry = sourceGeometry.getIndex() ? sourceGeometry.toNonIndexed() : sourceGeometry;
  if (geometry !== sourceGeometry) {
    sourceGeometry.dispose();
  }

  const maxEdge = options.maxEdgeLength;
  if (!Number.isFinite(maxEdge) || maxEdge <= 0) {
    if (!geometry.getAttribute("normal")) {
      geometry.computeVertexNormals();
    }
    return geometry;
  }

  const maxIterations = Math.max(0, options.maxIterations ?? 4);
  const maxTriangles = Math.max(1, options.maxTriangles ?? 25000);
  const maxEdgeSq = maxEdge * maxEdge;

  const posAttr = geometry.getAttribute("position") as THREE.BufferAttribute;
  let current: number[] = Array.from(posAttr.array as ArrayLike<number>);

  for (let iteration = 0; iteration < maxIterations; iteration += 1) {
    const triCount = Math.floor(current.length / 9);
    if (triCount >= maxTriangles) {
      break;
    }

    const next: number[] = [];
    let subdivided = false;

    for (let t = 0; t < triCount; t += 1) {
      const o = t * 9;
      const a: Vec3 = [current[o], current[o + 1], current[o + 2]];
      const b: Vec3 = [current[o + 3], current[o + 4], current[o + 5]];
      const c: Vec3 = [current[o + 6], current[o + 7], current[o + 8]];

      const dab = edgeLengthSq(a, b);
      const dbc = edgeLengthSq(b, c);
      const dca = edgeLengthSq(c, a);
      const projectedTotal = Math.floor(next.length / 9) + (triCount - t);

      if (Math.max(dab, dbc, dca) > maxEdgeSq && projectedTotal + 1 <= maxTriangles) {
        subdivided = true;
        if (dab >= dbc && dab >= dca) {
          const m = midpoint(a, b);
          pushTriangle(next, a, m, c);
          pushTriangle(next, m, b, c);
        } else if (dbc >= dab && dbc >= dca) {
          const m = midpoint(b, c);
          pushTriangle(next, a, b, m);
          pushTriangle(next, a, m, c);
        } else {
          const m = midpoint(c, a);
          pushTriangle(next, a, b, m);
          pushTriangle(next, m, b, c);
        }
      } else {
        pushTriangle(next, a, b, c);
      }
    }

    current = next;
    if (!subdivided) {
      break;
    }
  }

  const out = new THREE.BufferGeometry();
  out.setAttribute("position", new THREE.BufferAttribute(new Float32Array(current), 3));
  out.computeVertexNormals();
  geometry.dispose();
  return out;
}

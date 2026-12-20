import * as THREE from "three";

export type NeonContourDedupeResult = {
  points: THREE.Vector3[];
  closed: boolean;
};

export type NeonTubeOptions = {
  tubeRadius: number;
  haloScale: number;
  radialSegments: number;
};

export type NeonTubeGeometriesResult = {
  coreGeometries: THREE.TubeGeometry[];
  haloGeometries: THREE.TubeGeometry[];
};

export function dedupeContourPoints(
  points: THREE.Vector2[],
  minDist = 1e-3,
): NeonContourDedupeResult {
  const unique: THREE.Vector3[] = [];
  const safeMinDist = Math.max(1e-5, minDist);

  for (const point of points) {
    const vec = new THREE.Vector3(point.x, point.y, 0);
    const prev = unique[unique.length - 1];
    if (!prev || prev.distanceTo(vec) >= safeMinDist) {
      unique.push(vec);
    }
  }

  let closed = false;
  if (unique.length >= 3 && unique[0].distanceTo(unique[unique.length - 1]) < 0.05) {
    closed = true;
    unique.pop();
  }

  return { points: unique, closed };
}

export function buildNeonTubeGeometries(
  contours: THREE.Vector2[][],
  options: NeonTubeOptions,
): NeonTubeGeometriesResult {
  const coreGeometries: THREE.TubeGeometry[] = [];
  const haloGeometries: THREE.TubeGeometry[] = [];
  const safeRadius = Math.max(0.4, options.tubeRadius);
  const safeHaloRadius = safeRadius * Math.max(1.1, options.haloScale);
  const safeRadial = Math.max(6, Math.min(16, Math.round(options.radialSegments)));

  for (const contour of contours) {
    const { points, closed } = dedupeContourPoints(contour, 1e-3);
    if (points.length < 3) {
      continue;
    }

    const curve = new THREE.CatmullRomCurve3(points, closed, "centripetal", 0.35);
    const tubularSegments = Math.max(16, Math.min(140, points.length * 4));
    const core = new THREE.TubeGeometry(curve, tubularSegments, safeRadius, safeRadial, closed);
    const halo = new THREE.TubeGeometry(curve, tubularSegments, safeHaloRadius, safeRadial, closed);
    coreGeometries.push(core);
    haloGeometries.push(halo);
  }

  return { coreGeometries, haloGeometries };
}

export function computeNeonFlickerIntensity(
  elapsedTime: number,
  flicker: number,
  reducedMotion: boolean,
): number {
  if (reducedMotion) {
    return 1;
  }

  const strength = Math.max(0, Math.min(1, flicker));
  const hum = 0.94 + 0.06 * Math.sin(elapsedTime * 11.5);
  const burstWindow = Math.sin(elapsedTime * 3.1) * Math.sin(elapsedTime * 17.3);
  const dip = burstWindow > 0.78 ? (burstWindow - 0.78) * 3.2 * strength : 0;
  return Math.max(0.25, Math.min(1.25, hum - dip));
}

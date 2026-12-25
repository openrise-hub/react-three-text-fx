export function clampKaleidoscopeSegments(segments: number): number {
  if (!Number.isFinite(segments)) {
    return 8;
  }
  return Math.max(2, Math.min(24, Math.round(segments)));
}

export function foldKaleidoscopeAngle(angle: number, segments: number): number {
  const safeSegments = clampKaleidoscopeSegments(segments);
  const wedge = (Math.PI * 2) / safeSegments;
  const halfWedge = wedge * 0.5;
  const safeAngle = Number.isFinite(angle) ? angle : 0;

  let wrapped = safeAngle % wedge;
  if (wrapped < 0) {
    wrapped += wedge;
  }

  return wrapped > halfWedge ? wedge - wrapped : wrapped;
}

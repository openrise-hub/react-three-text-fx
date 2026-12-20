export type TrailPattern = "lissajous" | "orbit" | "wave";

export type TrailPoseOptions = {
  trailCount: number;
  trailSpread: number;
  motionRadius: number;
  hueSpread: number;
  pattern: TrailPattern;
  elapsedTime: number;
  reducedMotion: boolean;
};

export type TrailLayerPose = {
  position: [number, number, number];
  rotation: [number, number, number];
  scale: number;
  opacity: number;
  hueShift: number;
};

function sampleCurvePoint(
  pattern: TrailPattern,
  t: number,
  radius: number,
): {
  position: [number, number, number];
  rotation: [number, number, number];
} {
  if (pattern === "orbit") {
    return {
      position: [
        Math.cos(t * 1.4) * radius,
        Math.sin(t * 1.4) * radius * 0.45,
        Math.sin(t * 1.4) * radius * 0.65,
      ],
      rotation: [Math.sin(t * 0.8) * 0.14, Math.cos(t * 1.4) * 0.28, 0],
    };
  }

  if (pattern === "wave") {
    return {
      position: [
        Math.sin(t * 1.35) * radius * 1.1,
        Math.sin(t * 2.7) * radius * 0.35,
        Math.cos(t * 1.35) * radius * 0.3,
      ],
      rotation: [Math.sin(t * 2.7) * 0.1, Math.sin(t * 1.35) * 0.18, Math.cos(t * 1.35) * 0.08],
    };
  }

  return {
    position: [
      Math.sin(t * 1.2) * radius,
      Math.sin(t * 2.4) * radius * 0.42,
      Math.cos(t * 1.2) * radius * 0.38,
    ],
    rotation: [Math.sin(t * 1.8) * 0.12, Math.cos(t * 1.2) * 0.22, Math.sin(t * 1.2) * 0.06],
  };
}

export function computeTrailLayerPoses(options: TrailPoseOptions): TrailLayerPose[] {
  const safeCount = Math.max(2, Math.min(16, Math.round(options.trailCount)));
  const safeSpread = Math.max(0, options.trailSpread);
  const safeRadius = Math.max(0, options.motionRadius);
  const poses: TrailLayerPose[] = [];

  for (let i = 0; i < safeCount; i += 1) {
    const ratio = i / Math.max(1, safeCount - 1);
    const opacity = i === 0 ? 1 : Math.max(0.08, (1 - ratio * 0.86) * 0.58);
    const scale = 1 - ratio * 0.1;
    const hueShift = i === 0 ? 0 : ratio * options.hueSpread;

    if (options.reducedMotion) {
      poses.push({
        position: [0, 0, 0],
        rotation: [0, 0, 0],
        scale: 1,
        opacity,
        hueShift,
      });
      continue;
    }

    const layerTime = options.elapsedTime - i * safeSpread;
    const sampled = sampleCurvePoint(options.pattern, layerTime, safeRadius);
    poses.push({
      position: [sampled.position[0], sampled.position[1], sampled.position[2] - i * 4.5],
      rotation: sampled.rotation,
      scale,
      opacity,
      hueShift,
    });
  }

  return poses;
}

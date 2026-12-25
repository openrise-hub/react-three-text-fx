import * as THREE from "three";

export function buildAccordionGeometry(
  width: number,
  height: number,
  folds: number,
): THREE.BufferGeometry {
  const safeWidth = Number.isFinite(width) && width > 20 ? width : 360;
  const safeHeight = Number.isFinite(height) && height > 20 ? height : 130;
  const safeFolds = Math.max(2, Math.min(24, Math.round(Number.isFinite(folds) ? folds : 8)));

  const geometry = new THREE.PlaneGeometry(safeWidth, safeHeight, safeFolds, 1);
  const nonIndexed = geometry.toNonIndexed();
  geometry.dispose();
  updateAccordionPositions(nonIndexed, 0.45, safeWidth, safeFolds);
  return nonIndexed;
}

export function updateAccordionPositions(
  geometry: THREE.BufferGeometry,
  foldAmount: number,
  width: number,
  folds: number,
): void {
  const posAttr = geometry.getAttribute("position") as THREE.BufferAttribute | undefined;
  const uvAttr = geometry.getAttribute("uv") as THREE.BufferAttribute | undefined;
  if (!posAttr || !uvAttr) {
    return;
  }

  const safeWidth = Number.isFinite(width) && width > 20 ? width : 360;
  const safeFolds = Math.max(2, Math.min(24, Math.round(Number.isFinite(folds) ? folds : 8)));
  const clampedFold = Math.max(0, Math.min(0.92, Number.isFinite(foldAmount) ? foldAmount : 0.45));

  const angle = clampedFold * Math.PI * 0.46;
  const panelWidth = safeWidth / safeFolds;
  const projectedPanel = panelWidth * Math.cos(angle);
  const totalSpan = projectedPanel * safeFolds;
  const depthAmp = panelWidth * Math.sin(angle) * 0.5;
  const startX = -totalSpan * 0.5;

  for (let i = 0; i < posAttr.count; i += 1) {
    const u = uvAttr.getX(i);
    const panelIndex = u * safeFolds;
    const x = startX + panelIndex * projectedPanel;
    const foldStep = Math.round(panelIndex);
    const z = (foldStep % 2 === 0 ? 1 : -1) * depthAmp;
    posAttr.setX(i, x);
    posAttr.setZ(i, z);
  }

  posAttr.needsUpdate = true;
  geometry.computeVertexNormals();
  geometry.computeBoundingBox();
}

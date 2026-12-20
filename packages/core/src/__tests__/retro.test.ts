import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { createBlueprintGridGeometry } from "../geometry/blueprint";
import { computeHalftoneRadius, sampleHalftoneGrid } from "../geometry/halftone";
import { buildLaserContourSegments, computeLaserHeadPosition } from "../geometry/laser";
import type { PolygonWithHoles } from "../geometry/voxel";
import { createBlueprintFillMaterial } from "../shaders/blueprint";
import { createPixelDissolveMaterial } from "../shaders/dissolve";
import { createLaserTrailMaterial } from "../shaders/laser";

const SQUARE_WITH_HOLE: PolygonWithHoles[] = [
  {
    outer: [
      { x: 0, y: 0 },
      { x: 100, y: 0 },
      { x: 100, y: 100 },
      { x: 0, y: 100 },
    ],
    holes: [
      [
        { x: 35, y: 35 },
        { x: 65, y: 35 },
        { x: 65, y: 65 },
        { x: 35, y: 65 },
      ],
    ],
  },
];

describe("retro and drafting text geometry and shaders", () => {
  it("builds finite CAD blueprint grid and X-axis reveal shader material", () => {
    const grid = createBlueprintGridGeometry(260, 120, 20);
    const pos = grid.getAttribute("position");
    expect(pos.count).toBeGreaterThan(0);
    for (let i = 0; i < pos.count; i += 1) {
      expect(Number.isFinite(pos.getX(i))).toBe(true);
      expect(Number.isFinite(pos.getY(i))).toBe(true);
    }
    grid.dispose();

    const mat = createBlueprintFillMaterial({
      color: "#1d4ed8",
      lineColor: "#93c5fd",
      minX: -120,
      maxX: 120,
    });
    expect(mat.transparent).toBe(true);
    expect(mat.uniforms.uReveal).toBeDefined();
    expect(mat.uniforms.uMinX.value).toBe(-120);
    expect(mat.uniforms.uMaxX.value).toBe(120);
    expect(mat.uniforms.uReducedMotion.value).toBe(0);
    expect(mat.fragmentShader).toContain("discard;");
    mat.dispose();
  });

  it("samples 45-degree halftone dots respecting holes and bounded dynamic scale", () => {
    const dots = sampleHalftoneGrid(SQUARE_WITH_HOLE, { dotSpacing: 12, maxDots: 200 });
    expect(dots.length).toBeGreaterThan(0);
    expect(dots.length).toBeLessThanOrEqual(200);

    const holeDot = dots.find((d) => Math.abs(d.x) < 10 && Math.abs(d.y) < 10);
    expect(holeDot).toBeUndefined();

    const r = computeHalftoneRadius(dots[0], 1.5, 2.2, false);
    expect(r).toBeGreaterThan(0.1);
    expect(r).toBeLessThanOrEqual(1.2);
    expect(computeHalftoneRadius(dots[0], 1.5, 2.2, true)).toBe(0.85);
  });

  it("builds cumulative laser contour table and computes active head position", () => {
    const contour = [new THREE.Vector2(-40, 0), new THREE.Vector2(0, 40), new THREE.Vector2(40, 0)];
    const table = buildLaserContourSegments([contour]);
    expect(table.totalLength).toBeGreaterThan(0);
    expect(table.geometry.getAttribute("aProgress")).toBeDefined();

    const start = computeLaserHeadPosition(table.segments, 0);
    const mid = computeLaserHeadPosition(table.segments, 0.5);
    const end = computeLaserHeadPosition(table.segments, 1);

    expect(start[0]).toBeCloseTo(-40, 3);
    expect(mid[1]).toBeCloseTo(40, 2);
    expect(end[0]).toBeCloseTo(40, 3);
    table.geometry.dispose();

    const mat = createLaserTrailMaterial({ color: "#fb7185", hotColor: "#fff7ed" });
    expect(mat.transparent).toBe(true);
    expect(mat.blending).toBe(THREE.AdditiveBlending);
    mat.dispose();
  });

  it("creates pure mod()-based 4x4 Bayer pixel dissolve material without bitwise ops", () => {
    const mat = createPixelDissolveMaterial({
      color: "#ffdb33",
      emberColor: "#ff4d4f",
      pixelSize: 6,
    });

    expect(mat.uniforms.uDissolve).toBeDefined();
    expect(mat.uniforms.uEmberColor).toBeDefined();
    expect(mat.uniforms.uReducedMotion.value).toBe(0);
    expect(mat.fragmentShader).toContain("mod(");
    expect(mat.fragmentShader).toContain("discard;");
    expect(mat.fragmentShader).not.toContain("&");
    expect(mat.fragmentShader).not.toContain("^");
    expect(mat.fragmentShader).not.toContain(">>");
    mat.dispose();
  });
});

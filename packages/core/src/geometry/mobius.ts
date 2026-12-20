import * as THREE from "three";

export function createMobiusGeometry(
  radius: number,
  stripWidth: number,
  uSegments = 128,
  vSegments = 20,
): THREE.BufferGeometry {
  const safeR = Number.isFinite(radius) ? Math.max(24, radius) : 105;
  const safeW = Number.isFinite(stripWidth) ? Math.max(8, stripWidth) : 44;
  const uSegs = Math.max(16, Math.min(200, Math.round(uSegments)));
  const vSegs = Math.max(2, Math.min(40, Math.round(vSegments)));

  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  for (let iu = 0; iu <= uSegs; iu += 1) {
    const u = iu / uSegs;
    const t = u * Math.PI * 2;
    const halfT = t * 0.5;

    for (let iv = 0; iv <= vSegs; iv += 1) {
      const v = iv / vSegs;
      const s = (v - 0.5) * safeW;
      const radial = safeR + s * Math.cos(halfT);
      const x = radial * Math.cos(t);
      const y = radial * Math.sin(t);
      const z = s * Math.sin(halfT);
      positions.push(x, y, z);
      uvs.push(u, v);
    }
  }

  const stride = vSegs + 1;
  for (let iu = 0; iu < uSegs; iu += 1) {
    for (let iv = 0; iv < vSegs; iv += 1) {
      const a = iu * stride + iv;
      const b = (iu + 1) * stride + iv;
      const c = (iu + 1) * stride + (iv + 1);
      const d = iu * stride + (iv + 1);
      indices.push(a, b, d, b, c, d);
    }
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}

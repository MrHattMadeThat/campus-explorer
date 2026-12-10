import * as THREE from 'three';

/**
 * Gable roof prism: ridge runs along X, `width` along X, `depth` along Z,
 * eaves at y = 0, ridge at y = height. Centred on the origin in X/Z.
 */
export function gableRoofGeometry(width: number, depth: number, height: number) {
  const s = new THREE.Shape();
  s.moveTo(-depth / 2, 0);
  s.lineTo(depth / 2, 0);
  s.lineTo(0, height);
  s.closePath();
  const g = new THREE.ExtrudeGeometry(s, { depth: width, bevelEnabled: false });
  // Shape lives in XY with extrusion along Z: turn it so the ridge runs along X.
  g.translate(0, 0, -width / 2);
  g.rotateY(Math.PI / 2);
  g.computeVertexNormals();
  return g;
}

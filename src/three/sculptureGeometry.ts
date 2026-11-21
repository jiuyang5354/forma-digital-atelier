import * as THREE from 'three';

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

/**
 * Evaluates a closed sculptural (2,3) harmonic minimal-knot spine curve.
 */
function sampleRibbonSpine(t: number, out: THREE.Vector3): THREE.Vector3 {
  const p = 2;
  const q = 3;
  const R = 1.12;
  const r = 0.41;
  const phi = p * t;
  const theta = q * t;
  const radial = R + r * Math.cos(theta);

  out.set(
    radial * Math.cos(phi),
    r * Math.sin(theta) * 1.16,
    radial * Math.sin(phi),
  );
  return out;
}

/**
 * Procedural BufferGeometry #1:
 * Continuous twisted architectural Manifold Ribbon built with a seamless
 * rotation-minimizing (Bishop) frame and sculpted chamfered airfoil profile.
 */
export function createManifoldRibbonGeometry(
  uSteps = 216,
  vSteps = 44,
): THREE.BufferGeometry {
  const spinePoints: THREE.Vector3[] = [];
  const tangents: THREE.Vector3[] = [];
  const normals: THREE.Vector3[] = [];
  const binormals: THREE.Vector3[] = [];

  const eps = 0.0005;
  const pPrev = new THREE.Vector3();
  const pNext = new THREE.Vector3();

  for (let i = 0; i <= uSteps; i++) {
    const t = (i / uSteps) * Math.PI * 2;
    const pt = sampleRibbonSpine(t, new THREE.Vector3());
    spinePoints.push(pt);

    sampleRibbonSpine(t - eps, pPrev);
    sampleRibbonSpine(t + eps, pNext);
    const tangent = pNext.clone().sub(pPrev).normalize();
    tangents.push(tangent);
  }

  // Initial normal orthogonal to tangents[0]
  const upSeed = new THREE.Vector3(0, 1, 0);
  if (Math.abs(tangents[0].dot(upSeed)) > 0.92) {
    upSeed.set(1, 0, 0);
  }
  const n0 = new THREE.Vector3().crossVectors(tangents[0], upSeed).normalize();
  normals.push(n0);

  // Parallel transport along the spine (Bishop frame — zero Frenet flips)
  const rotAxis = new THREE.Vector3();
  const qStep = new THREE.Quaternion();
  for (let i = 1; i <= uSteps; i++) {
    const prevT = tangents[i - 1];
    const currT = tangents[i];
    const prevN = normals[i - 1].clone();

    rotAxis.crossVectors(prevT, currT);
    const sinA = rotAxis.length();
    if (sinA > 1e-6) {
      rotAxis.normalize();
      const cosA = Math.max(-1, Math.min(1, prevT.dot(currT)));
      const angle = Math.atan2(sinA, cosA);
      qStep.setFromAxisAngle(rotAxis, angle);
      prevN.applyQuaternion(qStep);
    }
    // Re-orthogonalize
    prevN.addScaledVector(currT, -prevN.dot(currT)).normalize();
    normals.push(prevN);
  }

  // Measure holonomy angle at loop closure so start & end match seamlessly
  const startN = normals[0];
  const endN = normals[uSteps];
  const b0 = new THREE.Vector3().crossVectors(tangents[0], startN).normalize();
  const holonomy = Math.atan2(endN.dot(b0), endN.dot(startN));
  const architecturalTwist = Math.PI * 2; // Full continuous sculptural twist

  const qTwist = new THREE.Quaternion();
  for (let i = 0; i <= uSteps; i++) {
    const u = i / uSteps;
    const totalAngle = -holonomy * u + architecturalTwist * u;
    qTwist.setFromAxisAngle(tangents[i], totalAngle);
    normals[i].applyQuaternion(qTwist).normalize();
    const b = new THREE.Vector3().crossVectors(tangents[i], normals[i]).normalize();
    binormals.push(b);
  }

  const vertexCount = (uSteps + 1) * (vSteps + 1);
  const positions = new Float32Array(vertexCount * 3);
  const uvs = new Float32Array(vertexCount * 2);
  const phases = new Float32Array(vertexCount * 2);
  const edgeMask = new Float32Array(vertexCount);
  const indices: number[] = [];

  let ptr = 0;
  let uvPtr = 0;
  let edgePtr = 0;

  for (let i = 0; i <= uSteps; i++) {
    const u = i / uSteps;
    const t = u * Math.PI * 2;
    const center = spinePoints[i];
    const N = normals[i];
    const B = binormals[i];

    // Sculptural breath along ribbon spine — calibrated for zero self-intersection
    const halfWidth = 0.205 + 0.055 * Math.sin(3 * t + 0.55);
    const halfThickness = 0.056 + 0.014 * Math.cos(3 * t - 0.2);

    for (let j = 0; j <= vSteps; j++) {
      const v = j / vSteps;
      const a = v * Math.PI * 2;
      const ca = Math.cos(a);
      const sa = Math.sin(a);

      // Architectural chamfered blade cross-section
      const localX = halfWidth * ca * (1.0 + 0.11 * Math.cos(2.0 * a));
      const localY = halfThickness * sa * (1.0 - 0.25 * ca * ca);

      const px = center.x + N.x * localX + B.x * localY;
      const py = center.y + N.y * localX + B.y * localY;
      const pz = center.z + N.z * localX + B.z * localY;

      positions[ptr++] = px;
      positions[ptr++] = py;
      positions[ptr++] = pz;

      uvs[uvPtr] = u;
      uvs[uvPtr + 1] = v;
      phases[uvPtr] = u;
      phases[uvPtr + 1] = v;
      uvPtr += 2;

      // 1.0 along razor architectural edges, 0.0 along flat ribbon spine
      edgeMask[edgePtr++] = Math.pow(Math.abs(ca), 2.2);
    }
  }

  for (let i = 0; i < uSteps; i++) {
    for (let j = 0; j < vSteps; j++) {
      const a = i * (vSteps + 1) + j;
      const b = (i + 1) * (vSteps + 1) + j;
      const c = (i + 1) * (vSteps + 1) + (j + 1);
      const d = i * (vSteps + 1) + (j + 1);

      indices.push(a, b, d);
      indices.push(b, c, d);
    }
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  geometry.setAttribute('aPhase', new THREE.BufferAttribute(phases, 2));
  geometry.setAttribute('aEdgeMask', new THREE.BufferAttribute(edgeMask, 1));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();

  // Weld seam normals cleanly across u=0/uSteps and v=0/vSteps
  const normAttr = geometry.getAttribute('normal') as THREE.BufferAttribute;
  const nA = new THREE.Vector3();
  const nB = new THREE.Vector3();

  for (let j = 0; j <= vSteps; j++) {
    const idxStart = j;
    const idxEnd = uSteps * (vSteps + 1) + j;
    nA.fromBufferAttribute(normAttr, idxStart);
    nB.fromBufferAttribute(normAttr, idxEnd);
    nA.add(nB).normalize();
    normAttr.setXYZ(idxStart, nA.x, nA.y, nA.z);
    normAttr.setXYZ(idxEnd, nA.x, nA.y, nA.z);
  }

  for (let i = 0; i <= uSteps; i++) {
    const idxStart = i * (vSteps + 1);
    const idxEnd = i * (vSteps + 1) + vSteps;
    nA.fromBufferAttribute(normAttr, idxStart);
    nB.fromBufferAttribute(normAttr, idxEnd);
    nA.add(nB).normalize();
    normAttr.setXYZ(idxStart, nA.x, nA.y, nA.z);
    normAttr.setXYZ(idxEnd, nA.x, nA.y, nA.z);
  }

  normAttr.needsUpdate = true;
  return geometry;
}

/**
 * Procedural BufferGeometry #2:
 * Precision fluted architectural monolith vessel nested inside the ribbon void.
 */
export function createFlutedMonolithCoreGeometry(
  radialSteps = 128,
  heightSteps = 64,
): THREE.BufferGeometry {
  const vertexCount = (heightSteps + 1) * (radialSteps + 1);
  const positions = new Float32Array(vertexCount * 3);
  const uvs = new Float32Array(vertexCount * 2);
  const phases = new Float32Array(vertexCount * 2);
  const edgeMask = new Float32Array(vertexCount);
  const indices: number[] = [];

  const flutes = 18;
  const rx = 0.43;
  const ry = 0.62;

  let ptr = 0;
  let uvPtr = 0;
  let edgePtr = 0;

  for (let iy = 0; iy <= heightSteps; iy++) {
    const v = iy / heightSteps; // 0 (bottom) -> 1 (top)
    const phi = v * Math.PI;
    const sinPhi = Math.sin(phi);
    const cosPhi = Math.cos(phi);

    // Subtle architectural flattening near polar crowns
    const crownFactor = 1.0 - 0.12 * Math.pow(Math.abs(cosPhi), 6.0);
    const fluteEnvelope = smoothstep(0.08, 0.28, v) * smoothstep(0.92, 0.72, v);

    for (let ix = 0; ix <= radialSteps; ix++) {
      const u = ix / radialSteps;
      const theta = u * Math.PI * 2;

      // Crisp architectural harmonic fluting + subtle sculptural twist
      const fluteWave = Math.cos(flutes * theta + v * 1.4);
      const radiusScale = 1.0 + 0.052 * fluteWave * fluteEnvelope;

      const r = rx * sinPhi * radiusScale;
      const x = r * Math.cos(theta);
      const y = -ry * cosPhi * crownFactor;
      const z = r * Math.sin(theta);

      positions[ptr++] = x;
      positions[ptr++] = y;
      positions[ptr++] = z;

      uvs[uvPtr] = u;
      uvs[uvPtr + 1] = v;
      phases[uvPtr] = u;
      phases[uvPtr + 1] = v;
      uvPtr += 2;

      edgeMask[edgePtr++] = Math.max(0, fluteWave) * fluteEnvelope;
    }
  }

  for (let iy = 0; iy < heightSteps; iy++) {
    for (let ix = 0; ix < radialSteps; ix++) {
      const a = iy * (radialSteps + 1) + ix;
      const b = (iy + 1) * (radialSteps + 1) + ix;
      const c = (iy + 1) * (radialSteps + 1) + (ix + 1);
      const d = iy * (radialSteps + 1) + (ix + 1);

      indices.push(a, d, b);
      indices.push(b, d, c);
    }
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  geometry.setAttribute('aPhase', new THREE.BufferAttribute(phases, 2));
  geometry.setAttribute('aEdgeMask', new THREE.BufferAttribute(edgeMask, 1));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();

  // Weld longitude seam normals
  const normAttr = geometry.getAttribute('normal') as THREE.BufferAttribute;
  const nA = new THREE.Vector3();
  const nB = new THREE.Vector3();
  for (let iy = 0; iy <= heightSteps; iy++) {
    const idxStart = iy * (radialSteps + 1);
    const idxEnd = iy * (radialSteps + 1) + radialSteps;
    nA.fromBufferAttribute(normAttr, idxStart);
    nB.fromBufferAttribute(normAttr, idxEnd);
    nA.add(nB).normalize();
    normAttr.setXYZ(idxStart, nA.x, nA.y, nA.z);
    normAttr.setXYZ(idxEnd, nA.x, nA.y, nA.z);
  }
  normAttr.needsUpdate = true;

  return geometry;
}

/**
 * Procedural BufferGeometry #3:
 * Machined chamfered metallic architectural datum ring (astrolabe gimbal arc).
 */
export function createDatumRingGeometry(
  radius = 1.92,
  bandWidth = 0.022,
  bandDepth = 0.012,
  radialSegments = 160,
): THREE.BufferGeometry {
  // 8-point chamfered rectangular cross-section
  const c = 0.35;
  const hw = bandWidth * 0.5;
  const hd = bandDepth * 0.5;
  const profile: [number, number][] = [
    [hw, hd * (1 - c)],
    [hw * (1 - c), hd],
    [-hw * (1 - c), hd],
    [-hw, hd * (1 - c)],
    [-hw, -hd * (1 - c)],
    [-hw * (1 - c), -hd],
    [hw * (1 - c), -hd],
    [hw, -hd * (1 - c)],
    [hw, hd * (1 - c)],
  ];

  const pCount = profile.length;
  const vertexCount = (radialSegments + 1) * pCount;
  const positions = new Float32Array(vertexCount * 3);
  const uvs = new Float32Array(vertexCount * 2);
  const phases = new Float32Array(vertexCount * 2);
  const edgeMask = new Float32Array(vertexCount);
  const indices: number[] = [];

  let ptr = 0;
  let uvPtr = 0;
  let edgePtr = 0;

  for (let i = 0; i <= radialSegments; i++) {
    const u = i / radialSegments;
    const angle = u * Math.PI * 2;
    const ca = Math.cos(angle);
    const sa = Math.sin(angle);

    for (let j = 0; j < pCount; j++) {
      const [pxOff, pyOff] = profile[j];
      const r = radius + pxOff;
      positions[ptr++] = r * ca;
      positions[ptr++] = pyOff;
      positions[ptr++] = r * sa;

      const v = j / (pCount - 1);
      uvs[uvPtr] = u;
      uvs[uvPtr + 1] = v;
      phases[uvPtr] = u;
      phases[uvPtr + 1] = v;
      uvPtr += 2;

      edgeMask[edgePtr++] = 0.9;
    }
  }

  for (let i = 0; i < radialSegments; i++) {
    for (let j = 0; j < pCount - 1; j++) {
      const a = i * pCount + j;
      const b = (i + 1) * pCount + j;
      const cIdx = (i + 1) * pCount + (j + 1);
      const d = i * pCount + (j + 1);
      indices.push(a, b, d);
      indices.push(b, cIdx, d);
    }
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  geometry.setAttribute('aPhase', new THREE.BufferAttribute(phases, 2));
  geometry.setAttribute('aEdgeMask', new THREE.BufferAttribute(edgeMask, 1));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}

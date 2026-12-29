import fs from 'node:fs';
import path from 'node:path';

function readGlbJson(filePath) {
  const buf = fs.readFileSync(filePath);
  if (buf.length < 20) {
    throw new Error(`File too small to be a GLB: ${filePath}`);
  }
  const magic = buf.toString('ascii', 0, 4);
  if (magic !== 'glTF') {
    throw new Error(`Invalid GLB magic "${magic}" in ${filePath}`);
  }
  const chunkLen = buf.readUInt32LE(12);
  const chunkType = buf.readUInt32LE(16);
  if (chunkType !== 0x4e4f534a) {
    throw new Error(`Expected JSON chunk in ${filePath}`);
  }
  const jsonStr = buf.toString('utf8', 20, 20 + chunkLen);
  return JSON.parse(jsonStr);
}

function composeMatrix(node) {
  if (node.matrix) return node.matrix;
  const [tx, ty, tz] = node.translation ?? [0, 0, 0];
  const [qx, qy, qz, qw] = node.rotation ?? [0, 0, 0, 1];
  const [sx, sy, sz] = node.scale ?? [1, 1, 1];

  const x2 = qx + qx, y2 = qy + qy, z2 = qz + qz;
  const xx = qx * x2, xy = qx * y2, xz = qx * z2;
  const yy = qy * y2, yz = qy * z2, zz = qz * z2;
  const wx = qw * x2, wy = qw * y2, wz = qw * z2;

  return [
    (1 - (yy + zz)) * sx, (xy + wz) * sx, (xz - wy) * sx, 0,
    (xy - wz) * sy, (1 - (xx + zz)) * sy, (yz + wx) * sy, 0,
    (xz + wy) * sz, (yz - wx) * sz, (1 - (xx + yy)) * sz, 0,
    tx, ty, tz, 1,
  ];
}

function mulMat4(a, b) {
  const out = new Array(16).fill(0);
  for (let c = 0; c < 4; c++) {
    for (let r = 0; r < 4; r++) {
      out[c * 4 + r] =
        a[r] * b[c * 4] +
        a[4 + r] * b[c * 4 + 1] +
        a[8 + r] * b[c * 4 + 2] +
        a[12 + r] * b[c * 4 + 3];
    }
  }
  return out;
}

function transformPoint(m, x, y, z) {
  return [
    m[0] * x + m[4] * y + m[8] * z + m[12],
    m[1] * x + m[5] * y + m[9] * z + m[13],
    m[2] * x + m[6] * y + m[10] * z + m[14],
  ];
}

function computeMeshBounds(gltf) {
  const nodes = gltf.nodes ?? [];
  const meshes = gltf.meshes ?? [];
  const accessors = gltf.accessors ?? [];

  let minX = Infinity, minY = Infinity, minZ = Infinity;
  let maxX = -Infinity, maxY = -Infinity, maxZ = -Infinity;

  const sceneIdx = gltf.scene ?? 0;
  const rootNodes = gltf.scenes?.[sceneIdx]?.nodes ?? [];
  const identity = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1];

  function visit(nodeIdx, parentMat) {
    const node = nodes[nodeIdx];
    if (!node) return;
    const worldMat = mulMat4(parentMat, composeMatrix(node));

    if (node.mesh !== undefined) {
      const mesh = meshes[node.mesh];
      for (const prim of mesh?.primitives ?? []) {
        const posAccIdx = prim.attributes?.POSITION;
        if (posAccIdx !== undefined) {
          const acc = accessors[posAccIdx];
          if (acc?.min && acc?.max) {
            for (const cx of [acc.min[0], acc.max[0]]) {
              for (const cy of [acc.min[1], acc.max[1]]) {
                for (const cz of [acc.min[2], acc.max[2]]) {
                  const [wx, wy, wz] = transformPoint(worldMat, cx, cy, cz);
                  minX = Math.min(minX, wx);
                  minY = Math.min(minY, wy);
                  minZ = Math.min(minZ, wz);
                  maxX = Math.max(maxX, wx);
                  maxY = Math.max(maxY, wy);
                  maxZ = Math.max(maxZ, wz);
                }
              }
            }
          }
        }
      }
    }

    for (const child of node.children ?? []) {
      visit(child, worldMat);
    }
  }

  for (const r of rootNodes) {
    visit(r, identity);
  }

  if (!Number.isFinite(minX)) {
    return { x: 0, y: 0, z: 0 };
  }
  return {
    x: Number((maxX - minX).toFixed(4)),
    y: Number((maxY - minY).toFixed(4)),
    z: Number((maxZ - minZ).toFixed(4)),
  };
}

function inspectGlb(filePath) {
  const gltf = readGlbJson(filePath);
  const nodes = gltf.nodes ?? [];
  const skins = gltf.skins ?? [];
  const meshes = gltf.meshes ?? [];
  const materials = gltf.materials ?? [];
  const animations = gltf.animations ?? [];

  const clipNames = animations.map((a, idx) => a.name ?? `clip_${idx}`);

  const jointNames = [];
  for (const skin of skins) {
    for (const jIdx of skin.joints ?? []) {
      const name = nodes[jIdx]?.name ?? `node_${jIdx}`;
      if (!jointNames.includes(name)) {
        jointNames.push(name);
      }
    }
  }

  const meshNodeNames = nodes
    .filter((n) => n.mesh !== undefined)
    .map((n, idx) => n.name ?? `mesh_node_${idx}`);

  const materialNames = materials.map((m, idx) => m.name ?? `material_${idx}`);

  const hasMorphTargets = meshes.some((m) =>
    (m.primitives ?? []).some((p) => Array.isArray(p.targets) && p.targets.length > 0),
  );

  const boundingBoxSize = computeMeshBounds(gltf);

  return {
    file: path.basename(filePath),
    path: filePath.replace(/\\/g, '/'),
    clipNames,
    jointCount: jointNames.length,
    jointNames,
    meshNodeNames,
    materialNames,
    hasMorphTargets,
    boundingBoxSize,
  };
}

const args = process.argv.slice(2);
if (args.length === 0) {
  console.error('Usage: node scripts/inspect-glb.mjs <file1.glb> [file2.glb ...]');
  process.exit(1);
}

const results = args.map(inspectGlb);
fs.writeFileSync('rig-report.json', JSON.stringify(results, null, 2), 'utf8');

for (const r of results) {
  console.log(`\n=== ${r.file} ===`);
  console.log(`Clips (${r.clipNames.length}):`, r.clipNames);
  console.log(`Joints (${r.jointCount}):`, r.jointNames.slice(0, 10), '...');
  console.log(`Meshes:`, r.meshNodeNames);
  console.log(`Materials:`, r.materialNames);
  console.log(`Has morph targets:`, r.hasMorphTargets);
  console.log(`Bounding box size (m):`, r.boundingBoxSize);
}
console.log('\nWrote rig-report.json');

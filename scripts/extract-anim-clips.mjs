import fs from 'node:fs';
import path from 'node:path';

function readGlb(filePath) {
  const buf = fs.readFileSync(filePath);
  const jsonLen = buf.readUInt32LE(12);
  const gltf = JSON.parse(buf.toString('utf8', 20, 20 + jsonLen));
  const binOffset = 20 + jsonLen + 8;
  const bin = buf.subarray(binOffset);
  return { gltf, bin };
}

const COMPONENT_SIZE = {
  5120: 1, // BYTE
  5121: 1, // UNSIGNED_BYTE
  5122: 2, // SHORT
  5123: 2, // UNSIGNED_SHORT
  5125: 4, // UNSIGNED_INT
  5126: 4, // FLOAT
};

const TYPE_COUNT = {
  SCALAR: 1,
  VEC2: 2,
  VEC3: 3,
  VEC4: 4,
};

function readAccessorAsFloatArray(gltf, bin, accessorIndex) {
  const acc = gltf.accessors[accessorIndex];
  const bv = gltf.bufferViews[acc.bufferView];
  const numComp = TYPE_COUNT[acc.type];
  const compSize = COMPONENT_SIZE[acc.componentType];
  const byteStride = bv.byteStride || numComp * compSize;
  const baseOffset = (bv.byteOffset || 0) + (acc.byteOffset || 0);
  const out = new Array(acc.count * numComp);

  for (let i = 0; i < acc.count; i++) {
    const off = baseOffset + i * byteStride;
    for (let c = 0; c < numComp; c++) {
      const p = off + c * compSize;
      let val = 0;
      if (acc.componentType === 5126) val = bin.readFloatLE(p);
      else if (acc.componentType === 5123) val = bin.readUInt16LE(p) / 65535;
      else if (acc.componentType === 5122) val = Math.max(bin.readInt16LE(p) / 32767, -1);
      else if (acc.componentType === 5121) val = bin.readUInt8(p) / 255;
      else if (acc.componentType === 5120) val = Math.max(bin.readInt8(p) / 127, -1);
      out[i * numComp + c] = Number(val.toFixed(6));
    }
  }
  return out;
}

const animDir = path.resolve('public/models/anim');
const outDir = path.resolve('public/models/anim/clips');
fs.mkdirSync(outDir, { recursive: true });

const skipModels = new Set(['Aj.glb', 'Ch03_nonPBR.glb', 'Ch43_nonPBR.glb', 'Ty.glb']);
const files = fs
  .readdirSync(animDir)
  .filter((f) => f.toLowerCase().endsWith('.glb') && !skipModels.has(f))
  .sort();

let totalBytes = 0;
for (const file of files) {
  const { gltf, bin } = readGlb(path.join(animDir, file));
  const anim = gltf.animations?.[0];
  if (!anim) continue;

  const tracks = [];
  let maxDuration = 0;

  for (const ch of anim.channels ?? []) {
    const targetPath = ch.target?.path;
    // Skip scale tracks so clips never distort character proportions across rigs.
    if (targetPath === 'scale') continue;

    const rawNodeName = gltf.nodes?.[ch.target.node]?.name;
    if (!rawNodeName) continue;
    // Match Three.js GLTFLoader node-name sanitization (strips ':', '.', etc.)
    const nodeName = rawNodeName.replace(/[:.[\]/\\\s]/g, '');

    const sampler = anim.samplers[ch.sampler];
    const times = readAccessorAsFloatArray(gltf, bin, sampler.input);
    const values = readAccessorAsFloatArray(gltf, bin, sampler.output);
    if (times.length > 0 && times[times.length - 1] > maxDuration) {
      maxDuration = times[times.length - 1];
    }

    const trackType = targetPath === 'rotation' ? 'quaternion' : 'vector';
    const propName = targetPath === 'rotation' ? 'quaternion' : 'position';

    tracks.push({
      name: `${nodeName}.${propName}`,
      type: trackType,
      times,
      values,
    });
  }

  const clipJson = {
    name: path.basename(file, '.glb'),
    duration: Number(maxDuration.toFixed(4)),
    tracks,
  };

  const outName = `${path.basename(file, '.glb')}.anim.json`;
  const outPath = path.join(outDir, outName);
  const jsonStr = JSON.stringify(clipJson);
  fs.writeFileSync(outPath, jsonStr, 'utf8');
  totalBytes += jsonStr.length;
  console.log(`  [OK] ${file} -> clips/${outName} (${(jsonStr.length / 1024).toFixed(1)} KB, ${tracks.length} tracks, ${clipJson.duration}s)`);
}

console.log(`Done! Total extracted clip JSON size: ${(totalBytes / 1024 / 1024).toFixed(2)} MB`);

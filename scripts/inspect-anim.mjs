import fs from 'node:fs';
import path from 'node:path';

function readGlbJson(filePath) {
  const buf = fs.readFileSync(filePath);
  const magic = buf.toString('utf8', 0, 4);
  if (magic !== 'glTF') {
    throw new Error(`${filePath}: invalid GLB magic "${magic}"`);
  }
  const chunkLength = buf.readUInt32LE(12);
  const chunkType = buf.toString('utf8', 16, 20);
  if (chunkType !== 'JSON') {
    throw new Error(`${filePath}: expected JSON chunk, got "${chunkType}"`);
  }
  return JSON.parse(buf.toString('utf8', 20, 20 + chunkLength));
}

function inspectAnimGlb(filePath) {
  const gltf = readGlbJson(filePath);
  const nodes = gltf.nodes ?? [];
  const skins = gltf.skins ?? [];
  const accessors = gltf.accessors ?? [];
  const animations = gltf.animations ?? [];

  const jointNames = [];
  for (const skin of skins) {
    for (const jIdx of skin.joints ?? []) {
      const name = nodes[jIdx]?.name ?? `node_${jIdx}`;
      if (!jointNames.includes(name)) {
        jointNames.push(name);
      }
    }
  }

  const clips = animations.map((anim, idx) => {
    const name = anim.name ?? `clip_${idx}`;
    let maxTime = 0;
    for (const sampler of anim.samplers ?? []) {
      const acc = accessors[sampler.input];
      if (acc && Array.isArray(acc.max) && typeof acc.max[0] === 'number') {
        if (acc.max[0] > maxTime) maxTime = acc.max[0];
      }
    }

    let hasRootTranslation = false;
    for (const ch of anim.channels ?? []) {
      const targetNode = nodes[ch.target?.node ?? -1];
      const nodeName = targetNode?.name ?? '';
      if (ch.target?.path === 'translation' && /hips/i.test(nodeName)) {
        hasRootTranslation = true;
        break;
      }
    }

    return {
      name,
      durationSec: Number(maxTime.toFixed(3)),
      hasRootTranslation,
    };
  });

  return {
    file: path.basename(filePath),
    clips,
    jointCount: jointNames.length,
    firstJoint: jointNames[0] ?? null,
    lastJoint: jointNames[jointNames.length - 1] ?? null,
  };
}

const animDir = path.resolve('public/models/anim');
const files = fs
  .readdirSync(animDir)
  .filter((f) => f.toLowerCase().endsWith('.glb'))
  .sort();

const report = files.map((f) => inspectAnimGlb(path.join(animDir, f)));
fs.writeFileSync('anim-report.json', JSON.stringify(report, null, 2), 'utf8');

for (const entry of report) {
  console.log(
    `${entry.file} | joints=${entry.jointCount} (${entry.firstJoint} .. ${entry.lastJoint}) | clips=${JSON.stringify(entry.clips)}`,
  );
}
console.log(`\nWrote anim-report.json (${report.length} files)`);

import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const convert = require('fbx2gltf');

const inputDir = path.resolve('public/models/mixamo');
const outputDir = path.resolve('public/models/anim');

fs.mkdirSync(outputDir, { recursive: true });

const files = fs
  .readdirSync(inputDir)
  .filter((f) => f.toLowerCase().endsWith('.fbx'))
  .sort();

console.log(`Converting ${files.length} FBX files from ${inputDir} -> ${outputDir}`);

for (const file of files) {
  const src = path.join(inputDir, file);
  const base = path.basename(file, path.extname(file));
  const dst = path.join(outputDir, `${base}.glb`);
  const t0 = Date.now();
  await convert(src, dst, ['--binary']);
  const stat = fs.statSync(dst);
  console.log(`  [OK] ${file} -> ${base}.glb (${(stat.size / 1024).toFixed(1)} KB, ${Date.now() - t0} ms)`);
}

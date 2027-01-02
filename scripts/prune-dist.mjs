import fs from 'node:fs';
import path from 'node:path';

const distDir = path.resolve('dist');
const mixamoDir = path.join(distDir, 'models', 'mixamo');
if (fs.existsSync(mixamoDir)) {
  fs.rmSync(mixamoDir, { recursive: true, force: true });
  console.log('[prune-dist] removed dist/models/mixamo');
}

const unusedAnimGlbs = [
  'Dodging Back.glb',
  'Getting Up.glb',
  'Hit By Car.glb',
  'Idle.glb',
  'Insult.glb',
  'Jumping.glb',
  'Laughing.glb',
  'Loser.glb',
  'Mma Kick.glb',
  'Punching.glb',
  'Rallying.glb',
  'Running.glb',
  'Shoulder Hit And Fall.glb',
  'Stable Sword Outward Slash.glb',
  'Start Walking.glb',
  'Stumble Backwards.glb',
  'Stunned.glb',
  'Threatening.glb',
  'Victory.glb',
];

for (const file of unusedAnimGlbs) {
  const target = path.join(distDir, 'models', 'anim', file);
  if (fs.existsSync(target)) {
    fs.rmSync(target, { force: true });
    console.log(`[prune-dist] removed dist/models/anim/${file}`);
  }
}

// Decode the 24-bit epoch-ms ticker embedded in the bottom caption strip of
// the continuous WebM recording, then map every mark to exact frame indices.
// Run: node demo/index-frames.mjs
import { spawn } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const DEMO = join(process.cwd(), 'demo');
const video = readFileSync(join(DEMO, 'video-path.txt'), 'utf8').trim();
const marksData = JSON.parse(readFileSync(join(DEMO, 'marks.json'), 'utf8'));
const ffmpeg = process.env.FFMPEG || 'ffmpeg';

// Ticker: 24 squares, 10px wide with 3px gap, right 24px, bottom 24px,
// 12px tall. Left edge = 1920 - 24 - (24*10 + 23*3) = 1587.
// Crop x=1580, y=1040, w=340, h=20. Bit i center = (12 + i*13, 10).
const CROP_W = 340;
const CROP_H = 20;
const FRAME_BYTES = CROP_W * CROP_H * 3;

const proc = spawn(ffmpeg, [
  '-v', 'error', '-i', video,
  '-vf', 'crop=340:20:1580:1040',
  '-f', 'rawvideo', '-pix_fmt', 'rgb24', 'pipe:1',
], { stdio: ['ignore', 'pipe', 'inherit'] });

const chunks = [];
for await (const chunk of proc.stdout) chunks.push(chunk);
const raw = Buffer.concat(chunks);
const totalFrames = Math.floor(raw.length / FRAME_BYTES);
if (totalFrames < 100) throw new Error(`only ${totalFrames} frames decoded`);
await new Promise((resolve, reject) => proc.on('close', (code) => code === 0 ? resolve() : reject(new Error(`ffmpeg ${code}`))));

const low = new Array(totalFrames);
for (let f = 0; f < totalFrames; f++) {
  let value = 0;
  const base = f * FRAME_BYTES;
  for (let i = 0; i < 24; i++) {
    const off = base + (10 * CROP_W + 12 + i * 13) * 3;
    if (raw[off] > 128) value |= (1 << i);
  }
  low[f] = value;
}

// Epoch ms low 24 bits increase monotonically during a short recording;
// frames on other origins have no ticker (low === 0) and are skipped.
const HIGH = 1 << 24;
// Align the high 24 bits to the first valid ticker frame near the first mark.
const firstValidFrame = low.findIndex(v => v > 100000 && v < 1000000);
const baseHigh = Math.round((marksData.marks[0].tick - low[firstValidFrame]) / HIGH) * HIGH;
const ticks = new Array(totalFrames).fill(-1);
for (let f = 0; f < totalFrames; f++) {
  if (low[f] > 100000 && low[f] < 1000000) ticks[f] = baseHigh + low[f];
}

const valid = ticks.filter(t => t > 0);
const first = valid[0];
const last = valid[valid.length - 1];
console.log(`frames ${totalFrames}, valid ticker frames ${valid.length}, tick range ${first}..${last} (first mark ${marksData.marks[0].tick})`);
if (last < marksData.marks[0].tick) throw new Error('ticker decode failed; check crop coordinates');

const located = marksData.marks.map((m) => {
  let best = 0;
  let bestD = Infinity;
  for (let f = 0; f < totalFrames; f++) {
    if (ticks[f] < 0) continue;
    const d = Math.abs(ticks[f] - m.tick);
    if (d < bestD) { bestD = d; best = f; }
  }
  return { ...m, startFrame: best, deltaMs: bestD, seconds: +(best / 25).toFixed(2) };
});
console.log('alignment deltas (ms):', located.map(m => `${m.id}:${m.deltaMs}`).join(' '));

const ranges = {};
for (let i = 0; i < located.length; i++) {
  const endFrame = i + 1 < located.length ? Math.max(located[i + 1].startFrame - 5, located[i].startFrame + 10) : totalFrames;
  ranges[located[i].id] = { startFrame: located[i].startFrame, endFrame, tick: located[i].tick };
  console.log(`${located[i].id.padEnd(12)} frame ${located[i].startFrame}..${endFrame} (${(located[i].startFrame / 25).toFixed(2)}s..${(endFrame / 25).toFixed(2)}s)`);
}
writeFileSync(join(DEMO, 'frames.json'), JSON.stringify({ video, totalFrames, fps: 25, ranges }, null, 2));

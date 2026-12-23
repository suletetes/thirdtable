// Sync the current source files into the live Vercel project folders
// while preserving their vercel.json and .vercel project links.
import { cpSync, existsSync, mkdirSync, readdirSync, statSync, rmSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const root = process.cwd();
const vercel = join(root, 'deploy', 'vercel');

function syncDir(src, dst, skip = new Set()) {
  mkdirSync(dst, { recursive: true });
  for (const name of readdirSync(dst)) {
    if (skip.has(name)) continue;
    const target = join(dst, name);
    const source = join(src, name);
    if (!existsSync(source)) { rmSync(target, { recursive: true, force: true }); continue; }
    if (statSync(source).isDirectory()) syncDir(source, target, skip);
    else cpSync(source, target);
  }
  for (const name of readdirSync(src)) {
    if (skip.has(name)) continue;
    const source = join(src, name);
    const target = join(dst, name);
    if (!existsSync(target)) cpSync(source, target, { recursive: true });
  }
}

function rewritePublicUrls(dst, id) {
  const origin = 'https://third-table-' + id + '.vercel.app';
  for (const file of ['catalogue.json', 'codebook.json', 'index.html']) {
    const path = join(dst, file);
    if (!existsSync(path)) continue;
    const text = readFileSync(path, 'utf8');
    const local = 'http://127.0.0.1:' + (id === 'foundation' ? 8081 : id === 'community' ? 8082 : 8083);
    const next = text.split(local).join(origin);
    if (next !== text) writeFileSync(path, next);
  }
}

const keep = new Set(['vercel.json', '.vercel']);
syncDir(join(root, 'deploy', 'console'), join(vercel, 'console'), keep);
cpSync(join(root, 'hosting', 'vercel', 'console.agent-manifest.json'), join(vercel, 'console', 'agent-manifest.json'));
for (const id of ['foundation', 'community', 'archive']) {
  const dst = join(vercel, 'publishers', id);
  syncDir(join(root, 'sites', id), dst, keep);
  rewritePublicUrls(dst, id);
}
console.log('synced console and publisher project folders with public source URLs');

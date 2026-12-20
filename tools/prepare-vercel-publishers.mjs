// Prepare Vercel deployments for the publisher origins and repoint the console.
// One repository, one author: distinct origins, not institutional independence.
import { cpSync, mkdirSync, readFileSync, rmSync, statSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const ROOT = process.cwd();
const VERCEL = join(ROOT, 'deploy', 'vercel');
const PUBLISHERS = [
  { id: 'foundation', host: 'fastly.jsdelivr.net' },
  { id: 'community', host: 'gcore.jsdelivr.net' },
  { id: 'archive', host: 'testingcf.jsdelivr.net' },
];
const REPO = '/gh/suletetes/thirdtable@main/deploy/sites';

function walk(dir, out = []) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p, out); else out.push(p);
  }
  return out;
}

function replaceOnce(text, from, to, label) {
  const parts = text.split(from);
  if (parts.length !== 2) throw new Error(`${label}: expected one occurrence, found ${parts.length - 1}`);
  return parts.join(to);
}

for (const { id, host } of PUBLISHERS) {
  const origin = `https://third-table-${id}.vercel.app`;
  const dst = join(VERCEL, 'publishers', id);
  rmSync(dst, { recursive: true, force: true });
  mkdirSync(dst, { recursive: true });
  cpSync(join(ROOT, 'deploy', 'sites', id), dst, { recursive: true });
  const oldBase = `https://${host}${REPO}/${id}`;
  let changed = 0;
  for (const file of walk(dst)) {
    if (!/\.(json|html)$/.test(file)) continue;
    const text = readFileSync(file, 'utf8');
    if (!text.includes(oldBase)) continue;
    writeFileSync(file, text.split(oldBase).join(origin));
    changed++;
  }
  if (!changed) throw new Error(`${id}: no source URLs rewritten`);
  writeFileSync(join(dst, 'vercel.json'), JSON.stringify({
    headers: [{
      source: '/(.*)',
      headers: [
        { key: 'Access-Control-Allow-Origin', value: '*' },
        { key: 'Referrer-Policy', value: 'no-referrer' },
        { key: 'X-Content-Type-Options', value: 'nosniff' },
      ],
    }],
  }, null, 2) + '\n');
  console.log(`${id}: ${origin} (${changed} files rewritten)`);
}

const configPath = join(VERCEL, 'console', 'shared', 'config.mjs');
let config = readFileSync(configPath, 'utf8');
for (const { id, host } of PUBLISHERS) {
  const from = `origin: 'https://${host}',\n      network: '${id}_register',\n      guide: '${id}_guide',\n      basePath: '${REPO}/${id}',\n      releasePathPrefix: '${REPO}/${id}/releases/',`;
  const to = `origin: 'https://third-table-${id}.vercel.app',\n      network: '${id}_register',\n      guide: '${id}_guide',\n      basePath: '/',\n      releasePathPrefix: '/releases/',`;
  config = replaceOnce(config, from, to, `console config ${id}`);
}
writeFileSync(configPath, config);

const manifestPath = join(VERCEL, 'console', 'agent-manifest.json');
const manifest = JSON.parse(readFileSync(manifestPath, 'utf8'));
manifest.allowed_peers = PUBLISHERS.map((p) => `https://third-table-${p.id}.vercel.app`);
manifest.llm_router.base_url = 'https://openrouter.ai/api/v1';
writeFileSync(manifestPath, JSON.stringify(manifest, null, 2) + '\n');
console.log('console config and manifest updated (publishers + default router)');

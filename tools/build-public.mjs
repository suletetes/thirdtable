// Third Table · public deployment builder.
// Generates deploy/ from the local sources: the console and worksheet for HTTPS
// hosting, and publisher catalogues whose source URLs are bound to their public
// origins. Nothing here is hand-maintained; the validation gate refuses a build
// with local origins left behind or two units sharing one origin.
//
// Topology (one repository, one author; the CDN mirrors are not independent
// institutions):
//   console     https://suletetes.github.io/thirdtable/
//   worksheet   https://cdn.jsdelivr.net/...
//   foundation  https://fastly.jsdelivr.net/...
//   community   https://gcore.jsdelivr.net/...
//   archive     https://testingcf.jsdelivr.net/...

import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const DEPLOY = join(ROOT, 'deploy');
const VERSION = 'main';
const REPO_PATH = `/gh/suletetes/thirdtable@${VERSION}/deploy`;
const CONSOLE_ORIGIN = 'https://suletetes.github.io';

const PUBLISHERS = [
  { id: 'foundation', host: 'fastly.jsdelivr.net' },
  { id: 'community', host: 'gcore.jsdelivr.net' },
  { id: 'archive', host: 'testingcf.jsdelivr.net' },
];
const WORKSHEET_HOST = 'cdn.jsdelivr.net';

const CONSOLE_FILES = [
  'index.html', 'style.css', 'console.mjs', 'assistant.css', 'site.js', 'site-actions.js', 'favicon.svg',
  'agent-manifest.json', 'release_review.network.json', 'release_review.hocon', 'links.json', 'agent-mcp.json',
  'runtime', 'bridge', '.well-known',
];
const CONSOLE_SHARED = ['shared/config.mjs', 'shared/release-contract.mjs'];

function replaceOnce(text, from, to, label) {
  const parts = text.split(from);
  if (parts.length !== 2) throw new Error(`${label}: expected exactly one occurrence of ${JSON.stringify(from)}, found ${parts.length - 1}`);
  return parts.join(to);
}

function walk(dir, out = []) {
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) walk(path, out);
    else out.push(path);
  }
  return out;
}

function copyConsole() {
  const target = join(DEPLOY, 'console');
  mkdirSync(target, { recursive: true });
  for (const name of CONSOLE_FILES) cpSync(join(ROOT, name), join(target, name), { recursive: true });
  for (const name of CONSOLE_SHARED) {
    mkdirSync(dirname(join(target, name)), { recursive: true });
    cpSync(join(ROOT, name), join(target, name));
  }
}

function writeConsoleConfig() {
  const path = join(DEPLOY, 'console', 'shared', 'config.mjs');
  let text = readFileSync(join(ROOT, 'shared', 'config.mjs'), 'utf8');
  text = replaceOnce(text, "consoleOrigin: 'http://127.0.0.1:8080'", `consoleOrigin: '${CONSOLE_ORIGIN}'`, 'consoleOrigin');
  text = replaceOnce(text, "worksheetOrigin: 'http://localhost:8090'", `worksheetOrigin: 'https://${WORKSHEET_HOST}'`, 'worksheetOrigin');
  for (const [index, publisher] of PUBLISHERS.entries()) {
    const original = `origin: 'http://127.0.0.1:808${index + 1}',\n      network: '${publisher.id}_register',\n      guide: '${publisher.id}_guide',\n      basePath: '/',\n      releasePathPrefix: '/releases/',`;
    const base = `${REPO_PATH}/sites/${publisher.id}`;
    const replacement = `origin: 'https://${publisher.host}',\n      network: '${publisher.id}_register',\n      guide: '${publisher.id}_guide',\n      basePath: '${base}',\n      releasePathPrefix: '${base}/releases/',`;
    text = replaceOnce(text, original, replacement, `publisher ${publisher.id}`);
  }
  writeFileSync(path, text);
}

function writeSites() {
  cpSync(join(ROOT, 'sites'), join(DEPLOY, 'sites'), {
    recursive: true,
    filter: (src) => !src.includes('publisher-adapter') && !src.includes(`${join('sites', 'clinic')}`) && !src.includes('clinic'),
  });
  for (const [index, publisher] of PUBLISHERS.entries()) {
    const origin = `http://127.0.0.1:808${index + 1}`;
    const publicBase = `https://${publisher.host}${REPO_PATH}/sites/${publisher.id}`;
    const dir = join(DEPLOY, 'sites', publisher.id);
    for (const file of walk(dir)) {
      if (!/\.(json|html)$/.test(file)) continue;
      const text = readFileSync(file, 'utf8');
      if (!text.includes(origin)) continue;
      writeFileSync(file, text.split(origin).join(publicBase));
    }
  }
}

function writeManifestPeers() {
  const path = join(DEPLOY, 'console', 'agent-manifest.json');
  const manifest = JSON.parse(readFileSync(path, 'utf8'));
  manifest.allowed_peers = PUBLISHERS.map((p) => `https://${p.host}`);
  manifest.peer_policy.note = 'Calls only the configured public publisher origins after the visitor agrees, plus page-local actions.';
  writeFileSync(path, JSON.stringify(manifest, null, 2) + '\n');
}

function writeWorksheet() {
  mkdirSync(join(DEPLOY, 'worksheet'), { recursive: true });
  cpSync(join(ROOT, 'worksheet', 'index.html'), join(DEPLOY, 'worksheet', 'index.html'));
}

function writeReadme() {
  const lines = [
    '# Third Table · generated public deployment',
    '',
    'Generated by `node tools/build-public.mjs`. Do not edit by hand.',
    '',
    '| Unit | Public origin | Base path |',
    '|---|---|---|',
    `| Review console | ${CONSOLE_ORIGIN} | /thirdtable/ (GitHub Pages) |`,
    `| Private worksheet | https://${WORKSHEET_HOST} | ${REPO_PATH}/worksheet/index.html |`,
    ...PUBLISHERS.map((p) => `| ${p.id} publisher | https://${p.host} | ${REPO_PATH}/sites/${p.id}/ |`),
    '',
    'All CDN origins are mirrors of the same public GitHub repository and share one author.',
    'Distinct origins are a technical boundary, not institutional independence.',
    '',
  ];
  writeFileSync(join(DEPLOY, 'README.md'), lines.join('\n'));
}

export function validateDeploy() {
  const config = readFileSync(join(DEPLOY, 'console', 'shared', 'config.mjs'), 'utf8');
  if (/127\.0\.0\.1|localhost/.test(config)) throw new Error('A local origin remains in the deployed console configuration');
  const worksheetOrigin = config.match(/worksheetOrigin: '([^']+)'/)[1];
  const consoleOrigin = config.match(/consoleOrigin: '([^']+)'/)[1];
  const publisherOrigins = [...config.matchAll(/origin: '(https:\/\/[^']+)'/g)].map((m) => m[1]);
  const origins = [consoleOrigin, worksheetOrigin, ...publisherOrigins];
  if (new Set(origins).size !== origins.length) throw new Error(`Two units share an origin: ${origins.join(', ')}`);
  if (origins.length !== 5) throw new Error(`Expected 5 distinct origins, found ${origins.length}`);
  for (const publisher of PUBLISHERS) {
    const catalogue = JSON.parse(readFileSync(join(DEPLOY, 'sites', publisher.id, 'catalogue.json'), 'utf8'));
    for (const record of catalogue.records) {
      const url = new URL(record.source);
      if (url.origin !== `https://${publisher.host}`) throw new Error(`${publisher.id} source origin is ${url.origin}`);
      if (!url.pathname.startsWith(`${REPO_PATH}/sites/${publisher.id}/releases/`)) throw new Error(`${publisher.id} source path is outside its release root: ${url.pathname}`);
    }
  }
  const worksheet = readFileSync(join(DEPLOY, 'worksheet', 'index.html'), 'utf8');
  if (!worksheet.includes(CONSOLE_ORIGIN)) throw new Error('The deployed worksheet does not accept the public console origin');
  const manifest = JSON.parse(readFileSync(join(DEPLOY, 'console', 'agent-manifest.json'), 'utf8'));
  if (manifest.allowed_peers.length !== PUBLISHERS.length) throw new Error('Manifest peers are not the deployed publishers');
  return { origins, publisherOrigins, worksheetOrigin, consoleOrigin };
}

function main() {
  rmSync(DEPLOY, { recursive: true, force: true });
  mkdirSync(DEPLOY, { recursive: true });
  copyConsole();
  writeConsoleConfig();
  writeSites();
  writeManifestPeers();
  writeWorksheet();
  writeReadme();
  const result = validateDeploy();
  for (const origin of result.origins) console.log(`origin ${origin}`);
  console.log(`OK deploy/ is consistent (${relative(ROOT, DEPLOY)})`);
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) main();

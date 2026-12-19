// Third Table · worksheet bundle generator.
// The sandboxed worksheet cannot import ordinary same-origin modules reliably,
// so the shared contract, solver, state machine and UI are inlined into one
// page. This script is the single build path; tests/bundle.test.mjs fails when
// the committed page drifts from these sources. CSP pins the exact inline
// script and style by SHA-256 rather than allowing 'unsafe-inline'.

import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const ROOT = new URL('..', import.meta.url);
const SOURCES = [
  'shared/release-contract.mjs',
  'worksheet/core.mjs',
  'worksheet/state.mjs',
  'worksheet/app.mjs',
];

export function stripModuleSyntax(code) {
  return code
    .replace(/^import\b[\s\S]*?;\s*\n/gm, '')
    .replace(/^export\s+(?=(?:async\s+)?(?:const|let|var|function|class))/gm, '');
}

export function bundleScript() {
  return SOURCES.map((path) => {
    const code = stripModuleSyntax(readFileSync(new URL(path, ROOT), 'utf8'));
    return `// ---- ${path} ----\n${code.trim()}\n`;
  }).join('\n');
}

export function sha256Base64(text) {
  return createHash('sha256').update(text, 'utf8').digest('base64');
}

export function generateWorksheet() {
  const style = readFileSync(new URL('worksheet/style.css', ROOT), 'utf8');
  const script = bundleScript();
  const shell = readFileSync(new URL('worksheet/shell.html', ROOT), 'utf8');
  const filled = shell
    .split('{{SCRIPT_HASH}}').join(sha256Base64(script))
    .split('{{STYLE_HASH}}').join(sha256Base64(style))
    .split('{{STYLE}}').join(style)
    .split('{{SCRIPT}}').join(script);
  if (filled.includes('{{')) throw new Error('Unreplaced template placeholder remains');
  return filled;
}

export function readCommittedWorksheet() {
  return readFileSync(new URL('worksheet/index.html', ROOT), 'utf8');
}

function main() {
  const check = process.argv.includes('--check');
  const generated = generateWorksheet();
  if (check) {
    const committed = readCommittedWorksheet();
    if (committed !== generated) {
      console.error('worksheet/index.html is stale. Run: node tools/build-worksheet.mjs');
      process.exit(1);
    }
    console.log('worksheet/index.html matches its sources and CSP hashes.');
    return;
  }
  writeFileSync(new URL('worksheet/index.html', ROOT), generated);
  console.log('Wrote worksheet/index.html');
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) main();

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { METHOD_NOTE } from '../worksheet/core.mjs';

const ROOT = new URL('..', import.meta.url);
const SOURCES = [
  'shared/release-contract.mjs',
  'worksheet/core.mjs',
  'worksheet/state.mjs',
  'worksheet/app.mjs',
];
const read = (path) => readFileSync(new URL(path, ROOT), 'utf8');
const sha256Base64 = (text) => createHash('sha256').update(text, 'utf8').digest('base64');
const stripModuleSyntax = (code) => code
  .replace(/^import\b[\s\S]*?;\s*\n/gm, '')
  .replace(/^export\s+(?=(?:async\s+)?(?:const|let|var|function|class))/gm, '');

function expectedWorksheet() {
  const script = SOURCES.map((path) => `// ---- ${path} ----\n${stripModuleSyntax(read(path)).trim()}\n`).join('\n');
  const style = read('worksheet/style.css');
  return read('worksheet/shell.html')
    .split('{{SCRIPT_HASH}}').join(sha256Base64(script))
    .split('{{STYLE_HASH}}').join(sha256Base64(style))
    .split('{{STYLE}}').join(style)
    .split('{{SCRIPT}}').join(script);
}

test('the committed worksheet equals a fresh build from its sources', () => {
  assert.equal(read('worksheet/index.html'), expectedWorksheet());
});

test('CSP pins the exact inline script and style by hash; no unsafe-inline', () => {
  const html = read('worksheet/index.html');
  const script = SOURCES.map((path) => `// ---- ${path} ----\n${stripModuleSyntax(read(path)).trim()}\n`).join('\n');
  const style = html.match(/<style>([\s\S]*)<\/style>/)[1];
  const csp = html.match(/Content-Security-Policy" content="([^"]+)"/)[1];
  assert(csp.includes(`script-src 'sha256-${sha256Base64(script)}'`));
  assert(csp.includes(`style-src 'sha256-${sha256Base64(style)}'`));
  assert(!csp.includes('unsafe-inline'));
  assert(csp.includes("connect-src 'none'"));
  assert(csp.includes("default-src 'none'"));
  assert(csp.includes("worker-src 'none'"));
  assert(csp.includes("form-action 'none'"));
});

test('the worksheet cannot reach the network, storage or its parent', () => {
  const script = SOURCES.map((path) => stripModuleSyntax(read(path))).join('\n');
  assert(!/\bpostMessage\s*\(/.test(script), 'worksheet must never post a message');
  assert(!/\bfetch\s*\(/.test(script), 'worksheet must never fetch');
  assert(!/\bXMLHttpRequest\b/.test(script));
  assert(!/\bWebSocket\b/.test(script));
  assert(!/\blocalStorage\b|\bsessionStorage\b|\bindexedDB\b|\bdocument\.cookie\b/.test(script));
  assert(!/\bimportScripts\b|\bserviceWorker\b/.test(script));
  const html = read('worksheet/index.html');
  const markup = html
    .replace(/<style>[\s\S]*?<\/style>/g, '')
    .replace(/<script>[\s\S]*?<\/script>/g, '');
  assert(!/<script[^>]+src=/i.test(markup));
  assert(!/<link[^>]+href=/i.test(markup));
  assert(!/<img[^>]+src=/i.test(markup));
  assert(!/url\(/i.test(markup));
  assert(!/https?:\/\//i.test(markup), 'no external URL in the private page markup');
});

test('the inlined bundle parses as one script', () => {
  const script = SOURCES.map((path) => stripModuleSyntax(read(path))).join('\n');
  assert(!/^\s*import\b/m.test(script), 'no import statements may survive bundling');
  assert(!/^\s*export\b/m.test(script), 'no export statements may survive bundling');
  assert.doesNotThrow(() => new Function(script));
});

test('the fixed method note is constant and carries no private values', () => {
  assert.match(METHOD_NOTE, /Third Table · Review method/);
  assert.match(METHOD_NOTE, /no case decision/);
  assert.match(METHOD_NOTE, /no privacy certification/i);
  for (const secret of ['34', '33', '29', 'Grade 7', 'H1', 'F1', 'C1']) {
    assert(!METHOD_NOTE.includes(secret), `method note must not contain ${secret}`);
  }
  const again = JSON.parse(JSON.stringify(METHOD_NOTE));
  assert.equal(Buffer.from(again, 'utf8').equals(Buffer.from(METHOD_NOTE, 'utf8')), true);
});

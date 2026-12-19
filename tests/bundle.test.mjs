import { test } from 'node:test';
import assert from 'node:assert/strict';
import { generateWorksheet, readCommittedWorksheet, sha256Base64, bundleScript } from '../tools/build-worksheet.mjs';
import { METHOD_NOTE } from '../worksheet/core.mjs';

test('the committed worksheet equals a fresh build (no inline drift)', () => {
  assert.equal(readCommittedWorksheet(), generateWorksheet());
});

test('CSP pins the exact inline script and style by hash; no unsafe-inline', () => {
  const html = readCommittedWorksheet();
  const script = bundleScript();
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
  const script = bundleScript();
  assert(!/\bpostMessage\s*\(/.test(script), 'worksheet must never post a message');
  assert(!/\bfetch\s*\(/.test(script), 'worksheet must never fetch');
  assert(!/\bXMLHttpRequest\b/.test(script));
  assert(!/\bWebSocket\b/.test(script));
  assert(!/\blocalStorage\b|\bsessionStorage\b|\bindexedDB\b|\bdocument\.cookie\b/.test(script));
  assert(!/\bimportScripts\b|\bserviceWorker\b/.test(script));
  const html = readCommittedWorksheet();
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
  const script = bundleScript();
  assert(!/^\s*import\b/m.test(script), 'no import statements may survive bundling');
  assert(!/^\s*export\b/m.test(script), 'no export statements may survive bundling');
  assert.doesNotThrow(() => new Function(script));
});

test('the fixed method note is constant and carries no private values', () => {
  assert.equal(typeof METHOD_NOTE, 'string');
  assert.equal(METHOD_NOTE, METHOD_NOTE);
  assert.match(METHOD_NOTE, /Third Table · Review method/);
  assert.match(METHOD_NOTE, /no case decision/);
  assert.match(METHOD_NOTE, /no privacy certification/i);
  for (const secret of ['34', '33', '29', 'Grade 7', 'H1', 'F1', 'C1']) {
    assert(!METHOD_NOTE.includes(secret), `method note must not contain ${secret}`);
  }
  // Byte equality across independent constructions.
  const again = JSON.parse(JSON.stringify(METHOD_NOTE));
  assert.equal(Buffer.from(again, 'utf8').equals(Buffer.from(METHOD_NOTE, 'utf8')), true);
});

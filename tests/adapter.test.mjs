import { test } from 'node:test';
import assert from 'node:assert/strict';
import { cpSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { checkPublisherSite } from '../tools/publish-check.mjs';

const TEMPLATE = fileURLToPath(new URL('../sites/publisher-adapter/template', import.meta.url));

test('the third-origin installation validates against the public contract', () => {
  const result = checkPublisherSite('sites/clinic');
  assert.equal(result.publisher, 'clinic');
  assert.equal(result.records, 1);
  assert.equal(result.origin, 'http://127.0.0.1:8084');
});

test('a clean copy of the adapter installs with a new publisher id and origin', () => {
  const dir = mkdtempSync(join(tmpdir(), 'tt-adapter-'));
  cpSync(TEMPLATE, dir, { recursive: true });
  const publisher = JSON.parse(readFileSync(join(dir, 'publisher.json'), 'utf8'));
  publisher.id = 'partner';
  publisher.name = 'Partner Test Publisher';
  publisher.origin = 'https://partner.example';
  writeFileSync(join(dir, 'publisher.json'), JSON.stringify(publisher, null, 2));
  const catalogue = JSON.parse(readFileSync(join(dir, 'catalogue.json'), 'utf8'));
  catalogue.publisher = 'partner';
  catalogue.records[0].publisher = 'partner';
  catalogue.records[0].source = 'https://partner.example/releases/EXAMPLE-1.html';
  writeFileSync(join(dir, 'catalogue.json'), JSON.stringify(catalogue, null, 2));
  const result = checkPublisherSite(dir);
  assert.equal(result.publisher, 'partner');
  assert.equal(result.origin, 'https://partner.example');
});

test('the checker refuses a catalogue that breaks the contract', () => {
  const dir = mkdtempSync(join(tmpdir(), 'tt-adapter-bad-'));
  cpSync(TEMPLATE, dir, { recursive: true });
  const catalogue = JSON.parse(readFileSync(join(dir, 'catalogue.json'), 'utf8'));
  catalogue.records[0].unexpected = true;
  writeFileSync(join(dir, 'catalogue.json'), JSON.stringify(catalogue));
  assert.throws(() => checkPublisherSite(dir), /unexpected/);
});

// Third Table · publisher adapter checker.
// Validates an installed publisher directory against the same strict public
// contract the console uses, and confirms that every source URL resolves to a
// human page that actually exists in the installation.

import { existsSync, readFileSync, statSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { LIMITS, parseStrictJson, todayIso, validateCatalogue } from '../shared/release-contract.mjs';

const CONFIG_KEYS = ['id', 'name', 'origin', 'releasePathPrefix'];

export function checkPublisherSite(dir, { today = todayIso() } = {}) {
  const root = resolve(dir);
  const read = (name) => {
    const path = join(root, name);
    if (!existsSync(path)) throw new Error(`Missing ${name} in ${root}`);
    return readFileSync(path, 'utf8');
  };
  const config = parseStrictJson(read('publisher.json'), LIMITS.maxFixtureBytes);
  if (!config || typeof config !== 'object' || Array.isArray(config)) throw new Error('publisher.json must be an object');
  const keys = Object.keys(config);
  const missing = CONFIG_KEYS.filter((k) => !keys.includes(k));
  const extra = keys.filter((k) => !CONFIG_KEYS.includes(k));
  if (missing.length || extra.length) throw new Error(`publisher.json must contain exactly ${CONFIG_KEYS.join(', ')}`);
  if (typeof config.name !== 'string' || !config.name.trim()) throw new Error('publisher.json name is required');

  const catalogueText = read('catalogue.json');
  const bytes = Buffer.byteLength(catalogueText, 'utf8');
  if (bytes > LIMITS.maxCatalogueBytes) throw new Error(`catalogue.json is ${bytes} bytes; limit ${LIMITS.maxCatalogueBytes}`);
  const catalogue = parseStrictJson(catalogueText, LIMITS.maxCatalogueBytes);
  validateCatalogue(catalogue, {
    [config.id]: { id: config.id, origin: config.origin, releasePathPrefix: config.releasePathPrefix },
  }, { today });
  if (!existsSync(join(root, 'index.html'))) throw new Error('Missing index.html');
  if (!existsSync(join(root, 'codebook.json'))) throw new Error('Missing codebook.json');
  parseStrictJson(read('codebook.json'), LIMITS.maxFixtureBytes);

  for (const record of catalogue.records) {
    const url = new URL(record.source);
    const relative = decodeURIComponent(url.pathname).replace(/^\/+/, '');
    const page = join(root, relative);
    if (!existsSync(page) || !statSync(page).isFile()) throw new Error(`Source page for ${record.id} r${record.revision} is missing: ${relative}`);
  }
  return { publisher: config.id, origin: config.origin, records: catalogue.records.length, bytes };
}

function main() {
  const dir = process.argv[2];
  if (!dir) {
    console.error('Usage: node tools/publish-check.mjs <publisher-directory>');
    process.exit(2);
  }
  try {
    const result = checkPublisherSite(dir);
    console.log(`OK ${result.publisher} · ${result.origin} · ${result.records} record(s) · ${result.bytes} bytes`);
  } catch (error) {
    console.error(`FAIL ${error.message}`);
    process.exit(1);
  }
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) main();

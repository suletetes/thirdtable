// Third Table upgraded demo recorder.
// Real deployed app only, 1920x1080, no secrets on screen, repeatable.
// Run: node demo/record.mjs  (reads CONFORMANCE_GEMINI_API_KEY from env or .env)
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join } from 'node:path';

const require = createRequire(import.meta.url);
let playwright;
try {
  playwright = require('playwright');
} catch {
  const fallback = createRequire('file:///C:/Users/Suleiman Abdulkadir/AppData/Local/Temp/opencode/demo-work/');
  playwright = fallback('playwright');
}
const { chromium } = playwright;

const ROOT = process.cwd();
const DEMO = join(ROOT, 'demo');
mkdirSync(DEMO, { recursive: true });
mkdirSync(join(DEMO, 'scenes'), { recursive: true });
const APP = 'https://console-five-omega.vercel.app/';
const PUBLISHER = 'https://third-table-foundation.vercel.app/';

function readKey() {
  if (process.env.CONFORMANCE_GEMINI_API_KEY) return process.env.CONFORMANCE_GEMINI_API_KEY.trim();
  try {
    return readFileSync(join(ROOT, '.env'), 'utf8').trim();
  } catch {
    return '';
  }
}
const API_KEY = readKey();

const browser = await chromium.launch({ headless: true });
const context = await browser.newContext({
  viewport: { width: 1920, height: 1080 },
  recordVideo: { dir: DEMO, size: { width: 1920, height: 1080 } },
});

// Pre-seed the provider setup in session storage so the API key is never typed
// or visible on screen. The ticker lives inside the bottom 100 px strip, which
// the final render replaces with drawn captions.
await context.addInitScript((key) => {
  const CONSOLE = 'https://console-five-omega.vercel.app';
  const WORKSHEET = 'https://third-table-worksheet.vercel.app';
  if (location.origin === WORKSHEET) return;
  if (location.origin === CONSOLE && key) {
    try {
      sessionStorage.setItem('nsweb-byok-tab-key', key);
      sessionStorage.setItem('nsweb-byok-key', key);
      sessionStorage.setItem('nsweb-byok-router', 'https://generativelanguage.googleapis.com/v1beta/openai');
      sessionStorage.setItem('nsweb-byok-model', 'models/gemini-3.8-flash');
    } catch {}
  }
  const install = () => {
    const style = document.createElement('style');
    style.textContent = `*{cursor:none!important}#tt-caption{position:fixed;left:0;right:0;bottom:0;z-index:2147483646;background:rgba(23,47,48,.96);color:#F7F7F1;font:600 28px/1.3 Arial,Helvetica,sans-serif;text-align:center;padding:30px 40px;pointer-events:none}#tt-ticker{position:fixed;right:24px;bottom:24px;z-index:2147483647;display:flex;gap:3px;pointer-events:none}#tt-ticker i{display:block;width:10px;height:12px;background:#000}`;
    document.head.append(style);
    const cap = document.createElement('div');
    cap.id = 'tt-caption';
    document.body.append(cap);
    window.__ttCaption = (text) => { cap.textContent = text || ''; };
    if (location.origin === CONSOLE) {
      const ticker = document.createElement('div');
      ticker.id = 'tt-ticker';
      const bits = [];
      for (let i = 0; i < 24; i++) {
        const b = document.createElement('i');
        ticker.append(b);
        bits.push(b);
      }
      document.body.append(ticker);
      const frame = () => {
        // Epoch milliseconds are monotonic across navigations and documents.
        // The low 24 bits wrap only every 4.6 hours.
        const tick = Math.floor(Date.now());
        window.__ttTick = tick;
        for (let i = 0; i < 24; i++) bits[i].style.background = ((tick >> i) & 1) ? '#fff' : '#000';
        requestAnimationFrame(frame);
      };
      requestAnimationFrame(frame);
    }
  };
  if (document.body) install();
  else document.addEventListener('DOMContentLoaded', install);
}, API_KEY);

const page = await context.newPage();
const ws = page.frameLocator('iframe#worksheet');
const caption = (text) => page.evaluate((t) => window.__ttCaption?.(t), text);
const scrollTo = async (selector, block = 'start') => {
  await ws.locator(selector).first().evaluate((el, b) => el.scrollIntoView({ block: b, behavior: 'instant' }), block);
  await page.waitForTimeout(250);
};
const hideOverlays = (hide) => page.evaluate((h) => {
  const c = document.getElementById('tt-caption');
  const t = document.getElementById('tt-ticker');
  if (c) c.style.display = h ? 'none' : '';
  if (t) t.style.display = h ? 'none' : '';
}, hide);

const marks = [];
let t0 = Date.now();
const importRecords = async () => {
  await page.getByRole('button', { name: 'Use verified records in the worksheet' }).click();
  await ws.locator('.decision-metric').waitFor({ timeout: 20000 });
  await page.waitForTimeout(700);
};
const allowTwo = async () => {
  await page.getByRole('button', { name: 'Allow this lookup' }).first().click();
  await page.getByText('CONSENTED · LOADED').first().waitFor({ timeout: 20000 });
  await page.getByRole('button', { name: 'Allow this lookup' }).first().click();
  await page.getByText('CONSENTED · LOADED').nth(1).waitFor({ timeout: 20000 });
  await page.waitForTimeout(800);
};
const mark = async (id, chapter, head, sub, captionText) => {
  await caption(captionText || head);
  await hideOverlays(true);
  await page.screenshot({ path: join(DEMO, 'scenes', `${id}.png`) });
  await hideOverlays(false);
  const tick = Date.now();
  const ms = Date.now() - t0;
  marks.push({ id, chapter, head, sub, tick, ms, at: new Date().toISOString() });
  console.log(`mark ${id} @ ${ms}ms tick=${tick}`);
};

// Generated title and outro cards in a separate non-recorded context.
const cardContext = await browser.newContext({ viewport: { width: 1920, height: 1080 } });
const cardPage = await cardContext.newPage();
const cardStyle = `
body{margin:0;background:#F7F7F1;color:#172F30;font-family:Georgia,serif;display:flex;flex-direction:column;justify-content:center;padding:120px}
.bar{height:12px;background:#06665B;position:absolute;top:0;left:0;right:0}
.eyebrow{font:600 20px Arial;letter-spacing:.2em;color:#506563;text-transform:uppercase}
h1{font-size:96px;font-weight:400;margin:24px 0 14px;line-height:1.08}
p{font:32px/1.4 Arial;color:#506563;max-width:1300px}
.bars{display:flex;gap:16px;align-items:end;margin-top:70px}
.bars div{width:36px;background:#DFF3E7;border:2px solid #06665B;border-radius:6px}
.bars div:nth-child(1){height:74px}.bars div:nth-child(2){height:120px;background:#06665B}.bars div:nth-child(3){height:92px}
.url{font:600 38px Arial;color:#06665B;margin-top:44px}
.foot{position:absolute;bottom:70px;left:120px;right:120px;display:flex;justify-content:space-between;font:20px Arial;color:#A13E27;border-top:2px solid #D6DFD8;padding-top:24px}`;
await cardPage.setViewportSize({ width: 1920, height: 1080 });
await cardPage.setContent(`<!doctype html><html><head><style>${cardStyle}</style></head><body><div class="bar"></div>
<div class="eyebrow">Open Agentic Web Challenge · Synthetic exercise</div>
<h1>Third Table</h1><p>What would this report reveal?</p>
<div class="bars"><div></div><div></div><div></div></div>
<div class="foot"><span>Independent public evidence · private statistical review</span><span>A scoped review cannot certify anonymity.</span></div></body></html>`);
await cardPage.screenshot({ path: join(DEMO, 'card-title.png') });
await cardPage.setContent(`<!doctype html><html><head><style>${cardStyle}</style></head><body><div class="bar"></div>
<h1>Third Table</h1><p>Check what a proposed publication reveals before you publish it.</p>
<div class="url">console-five-omega.vercel.app</div>
<div class="foot"><span>Apache-2.0 · Fictional exercise</span><span>A scoped review cannot certify anonymity.</span></div></body></html>`);
await cardPage.screenshot({ path: join(DEMO, 'card-outro.png') });
await cardContext.close();

// Cold open: produce the payoff first from the real app, then reset and rewind.
t0 = Date.now();
await page.goto(APP, { waitUntil: 'load' });
await ws.locator('#total').waitFor();
await allowTwo();
await importRecords();
await scrollTo('#result-section', 'start');
await page.waitForTimeout(900);
await mark('hook', '00 / THE REVEAL', '18 -> 1', 'An exact total resolves the withheld cell', '18 possible counts. One exact total leaves 1.');
await ws.locator('#reset').click();
await page.waitForTimeout(600);
await page.reload({ waitUntil: 'load' });
await ws.locator('#total').waitFor();
await page.waitForTimeout(800);

// Home page with no requests.
await mark('home', '01 / THE QUESTION', 'One question. Three public registers.', 'Consent per origin', 'One question. Three public registers.');
await page.waitForTimeout(900);

// Decline sends nothing, reload, then allow two origins.
await page.getByRole('button', { name: 'Decline' }).first().click();
await page.waitForTimeout(900);
await page.reload({ waitUntil: 'load' });
await ws.locator('#total').waitFor();
await allowTwo();
await mark('consent', '02 / CONSENT', 'Consent per origin', 'Declining sends nothing', 'Consent per origin. Declining sends nothing.');
await page.waitForTimeout(700);

// Publisher origin and its named agent network.
await page.goto(PUBLISHER, { waitUntil: 'load' });
await page.getByRole('heading', { name: 'Public release register' }).waitFor();
await page.waitForTimeout(900);
await mark('publisher', '03 / PUBLISHER', 'Named agent network', 'foundation_register on its own origin', 'Each publisher runs a named agent network on its own origin.');
await page.waitForTimeout(700);

// Return, consent again, import public facts one way.
await page.goto(APP, { waitUntil: 'load' });
await ws.locator('#total').waitFor();
await allowTwo();
await importRecords();
await mark('import', '04 / EVIDENCE', 'One-way import', 'Validated public facts only', 'Validated public facts cross one way into the private worksheet.');
await page.waitForTimeout(700);

// Exact comparison.
await scrollTo('#result-section', 'start');
await page.waitForTimeout(900);
await mark('exact', '05 / COMPARISON', '18 possible counts', 'This exact draft leaves 1, so it is held', '18 possible counts. This exact draft leaves 1.');
await page.waitForTimeout(900);

// Threshold alternative.
await scrollTo('#result-section table', 'center');
await page.waitForTimeout(900);
await mark('threshold', '05 / COMPARISON', '7 values, question answered', 'Threshold statement meets the example rule', 'A threshold statement leaves 7 values and answers the question.');
await page.waitForTimeout(900);

// Compatible witnesses.
await scrollTo('#result-section table >> nth=1', 'center');
await page.waitForTimeout(900);
await mark('witnesses', '05 / COMPARISON', 'Two compatible populations', 'Why the withheld cell is still unknown', 'Two compatible populations fit every reviewed report.');
await page.waitForTimeout(900);

// Archive discovery.
await page.getByRole('button', { name: 'Check archive' }).click();
await page.getByText('Archive is known. It cannot be removed until reset.').waitFor({ timeout: 20000 });
await page.waitForTimeout(400);
await importRecords();
await scrollTo('#result-section', 'start');
await page.waitForTimeout(900);
await mark('archive', '06 / ARCHIVE', '18 -> 3', 'Earlier decision withdrawn', 'Add the archive. 18 becomes 3. Earlier decision withdrawn.');
await page.waitForTimeout(900);

// Grounded agent turn with real provider key pre-seeded off screen.
const assistantInput = page.locator('#ns-input');
await assistantInput.evaluate(el => el.scrollIntoView({ block: 'center', behavior: 'instant' }));
await page.waitForTimeout(400);
const askAgent = async () => {
  await assistantInput.fill('Use your tools to list the public publisher catalogues and the declared scope for this census.');
  await assistantInput.press('Enter');
};
await askAgent();
try {
  await page.getByRole('heading', { name: 'Declared Review Scope' }).waitFor({ timeout: 25000 });
} catch {
  console.log('agent first attempt timed out; retrying once');
  await askAgent();
  await page.getByRole('heading', { name: 'Declared Review Scope' }).waitFor({ timeout: 35000 });
}
await page.getByRole('heading', { name: 'Public assistant' }).evaluate(el => el.scrollIntoView({ block: 'start', behavior: 'instant' }));
await page.waitForTimeout(700);
await mark('agent', '07 / AGENT', 'Grounded agent turn', 'Public catalogues and declared scope via Gemini', 'A grounded assistant reads the public catalogues through registered actions.');
await page.waitForTimeout(700);

// Fixed method note and reset.
await page.evaluate(() => {
  const f = document.getElementById('worksheet');
  if (f) f.scrollIntoView({ block: 'start', behavior: 'instant' });
});
await page.waitForTimeout(400);
await scrollTo('#download', 'center');
await page.waitForTimeout(400);
await ws.locator('#download').click();
await page.waitForTimeout(700);
await mark('note', '08 / RECORD', 'Fixed method note', 'No private value leaves the worksheet', 'A fixed method note downloads locally. No private value leaves.');
await ws.locator('#reset').click();
await page.waitForTimeout(600);

writeFileSync(join(DEMO, 'marks.json'), JSON.stringify({ app: APP, publisher: PUBLISHER, marks }, null, 2));
const video = page.video();
await context.close();
await browser.close();
writeFileSync(join(DEMO, 'video-path.txt'), await video.path());
console.log('recording complete');

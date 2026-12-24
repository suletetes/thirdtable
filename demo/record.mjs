// Third Table demo recorder: real deployed app only, 1920x1080, no secrets.
// Run: node demo/record.mjs
import { mkdirSync, writeFileSync } from 'node:fs';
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

const CAPTIONS = [
  { id: 'home', text: 'Review overlapping public reports before releasing a statistic.' },
  { id: 'consent', text: 'No request reaches a publisher until you allow that origin.' },
  { id: 'import', text: 'Validated public facts cross one way into the private worksheet.' },
  { id: 'exact', text: '18 possible Grade 7 counts before publication. This exact draft leaves one.' },
  { id: 'threshold', text: 'A threshold statement restores 7 values and answers the question.' },
  { id: 'witnesses', text: 'Two compatible example populations fit every reviewed report.' },
  { id: 'archive', text: 'Add the archive. 18 becomes 3. Already exposed under this rule.' },
  { id: 'note', text: 'A fixed method note downloads locally. No private value leaves the worksheet.' },
];

async function shot(page, name) {
  await page.screenshot({ path: join(DEMO, `card-${name}.png`) });
}

const browser = await chromium.launch({ headless: true });
const context = await browser.newContext({
  viewport: { width: 1920, height: 1080 },
  recordVideo: { dir: DEMO, size: { width: 1920, height: 1080 } },
});
const page = await context.newPage();
const marks = [];
let t0 = Date.now();
const mark = async (id, captionId) => {
  // Capture the real rendered app frame at this mark. Hide the DOM caption so
  // ffmpeg draws one caption matching this segment's narration exactly.
  await page.evaluate(() => { const c = document.getElementById('tt-caption'); if (c) c.style.display = 'none'; });
  await page.screenshot({ path: join(DEMO, 'scenes', `${id}.png`) });
  await page.evaluate(() => { const c = document.getElementById('tt-caption'); if (c) c.style.display = ''; });
  const ms = Date.now() - t0;
  marks.push({ id, captionId, ms, at: new Date().toISOString() });
  console.log(`mark ${id} @ ${ms}ms`);
};

await page.addInitScript(() => {
  const s = document.createElement('style');
  s.textContent = `*{cursor:none!important}#tt-caption{position:fixed;left:0;right:0;bottom:0;z-index:2147483647;background:rgba(23,47,48,.94);color:#F7F7F1;font:600 30px/1.3 Arial,Helvetica,sans-serif;text-align:center;padding:22px 40px;letter-spacing:.01em;pointer-events:none}`;
  document.addEventListener('DOMContentLoaded', () => {
    const d = document.createElement('div'); d.id = 'tt-caption'; d.textContent = '';
    document.body.append(d);
  });
});
const caption = async (text) => page.evaluate((t) => {
  const el = document.getElementById('tt-caption'); if (el) el.textContent = t;
}, text);

// Title and outro cards are rendered in a separate non-recorded context.
const cardContext = await browser.newContext({ viewport: { width: 1920, height: 1080 } });
const titlePage = await cardContext.newPage();
await titlePage.setViewportSize({ width: 1920, height: 1080 });
await titlePage.setContent(`<!doctype html><html><head><style>
body{margin:0;background:#F7F7F1;color:#172F30;font-family:Georgia,serif;display:flex;flex-direction:column;justify-content:center;padding:120px}
.bar{height:12px;background:#06665B;position:absolute;top:0;left:0;right:0}
.eyebrow{font:600 20px Arial;letter-spacing:.2em;color:#506563;text-transform:uppercase}
h1{font-size:96px;font-weight:400;margin:24px 0 14px;line-height:1.08}
p{font:32px/1.4 Arial;color:#506563;max-width:1200px}
.bars{display:flex;gap:16px;align-items:end;margin-top:80px}
.bars div{width:36px;background:#DFF3E7;border:2px solid #06665B;border-radius:6px}
.bars div:nth-child(1){height:74px}.bars div:nth-child(2){height:120px;background:#06665B}.bars div:nth-child(3){height:92px}
.foot{position:absolute;bottom:70px;left:120px;right:120px;display:flex;justify-content:space-between;font:20px Arial;color:#A13E27;border-top:2px solid #D6DFD8;padding-top:24px}
</style></head><body><div class="bar"></div>
<div class="eyebrow">Open Agentic Web Challenge · Synthetic exercise</div>
<h1>Third Table</h1><p>What would this report reveal?</p>
<div class="bars"><div></div><div></div><div></div></div>
<div class="foot"><span>Independent public evidence · private statistical review</span><span>A scoped review cannot certify anonymity.</span></div></body></html>`);
await shot(titlePage, 'title');
await titlePage.close();

// Outro card.
const outroPage = await cardContext.newPage();
await outroPage.setViewportSize({ width: 1920, height: 1080 });
await outroPage.setContent(`<!doctype html><html><head><style>
body{margin:0;background:#F7F7F1;color:#172F30;font-family:Georgia,serif;display:flex;flex-direction:column;justify-content:center;padding:120px}
.bar{height:12px;background:#06665B;position:absolute;top:0;left:0;right:0}
h1{font-size:88px;font-weight:400;margin:0 0 22px}
p{font:32px/1.4 Arial;color:#506563;max-width:1300px}
.url{font:600 38px Arial;color:#06665B;margin-top:44px}
.foot{position:absolute;bottom:70px;left:120px;right:120px;display:flex;justify-content:space-between;font:20px Arial;color:#A13E27;border-top:2px solid #D6DFD8;padding-top:24px}
</style></head><body><div class="bar"></div><h1>Third Table</h1>
<p>Check what a proposed publication reveals before you publish it.</p>
<div class="url">console-five-omega.vercel.app</div>
<div class="foot"><span>Apache-2.0 · Fictional exercise</span><span>A scoped review cannot certify anonymity.</span></div></body></html>`);
await shot(outroPage, 'outro');
await cardContext.close();

// Recorded journey.
t0 = Date.now();
await page.goto(APP, { waitUntil: 'load' });
await page.waitForSelector('iframe#worksheet');
const ws = page.frameLocator('iframe#worksheet');
await ws.locator('#total').waitFor();
const scrollTo = async (selector, block = 'start') => {
  await ws.locator(selector).first().evaluate((el, b) => el.scrollIntoView({ block: b, behavior: 'instant' }), block);
  await page.waitForTimeout(300);
  console.log(`scroll ${selector} -> ${await ws.locator('body').evaluate(() => window.scrollY)}`);
};

await caption(CAPTIONS[0].text);
await mark('home', 'home');
await page.waitForTimeout(3200);

// Decline sends nothing, reload for a clean state, then allow two origins.
await caption(CAPTIONS[1].text);
await page.getByRole('button', { name: 'Decline' }).first().click();
await page.waitForTimeout(1500);
await page.reload({ waitUntil: 'load' });
await ws.locator('#total').waitFor();
await mark('consent', 'consent');
await page.getByRole('button', { name: 'Allow this lookup' }).first().click();
await page.waitForTimeout(1500);
await page.getByRole('button', { name: 'Allow this lookup' }).first().click();
await page.waitForTimeout(1800);

// Import F1 + C1 (no archive): baseline 18, exact 1, threshold 7.
await caption(CAPTIONS[2].text);
await page.getByRole('button', { name: 'Use verified records in the worksheet' }).click();
await ws.locator('.decision-headline').waitFor();
await page.waitForTimeout(1500);
await mark('import', 'import');
await page.waitForTimeout(2200);

// Show the 18 metric, the exact draft row and the aligned threshold row.
await caption(CAPTIONS[3].text);
await scrollTo('#result-section', 'start');
await page.waitForTimeout(2200);
await mark('exact', 'exact');
await page.waitForTimeout(3800);

// Show the alternatives table where Threshold statement is marked Yes.
await caption(CAPTIONS[4].text);
await scrollTo('#result-section table', 'center');
await page.waitForTimeout(2000);
await mark('threshold', 'threshold');
await page.waitForTimeout(3800);

// Show the two compatible example populations and the scope caveat.
await caption(CAPTIONS[5].text);
await scrollTo('#result-section table >> nth=1', 'center');
await page.waitForTimeout(1800);
await mark('witnesses', 'witnesses');
await page.waitForTimeout(3500);

// Check the archive and re-import: 18 becomes 3.
await caption(CAPTIONS[6].text);
await page.getByRole('button', { name: 'Check archive' }).click();
await page.waitForTimeout(1800);
await page.getByRole('button', { name: 'Use verified records in the worksheet' }).click();
await page.waitForTimeout(1400);
await scrollTo('#result-section', 'start');
await page.waitForTimeout(1800);
await mark('archive', 'archive');
await page.waitForTimeout(3800);

// Method note download from the bottom of the worksheet, then reset.
await caption(CAPTIONS[7].text);
await scrollTo('#download', 'center');
await page.waitForTimeout(1000);
await ws.locator('#download').click();
await page.waitForTimeout(1200);
await mark('note', 'note');
await page.waitForTimeout(3800);
await ws.locator('#reset').click();
await page.waitForTimeout(1000);

console.log('recording complete');
writeFileSync(join(DEMO, 'marks.json'), JSON.stringify({ app: APP, captions: CAPTIONS, marks }, null, 2));
const video = page.video();
await context.close();
await browser.close();
writeFileSync(join(DEMO, 'video-path.txt'), await video.path());

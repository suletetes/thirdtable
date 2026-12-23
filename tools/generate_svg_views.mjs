#!/usr/bin/env node
// Third Table — pure SVG diagram generator (hand-drawn vector icons, no external assets).
// Run: node tools/generate_svg_views.mjs
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const OUT = join(process.cwd(), 'docs', 'diagrams');
mkdirSync(OUT, { recursive: true });

const C = {
  paper: '#F7F7F1', surface: '#FFFFFF', ink: '#172F30', secondary: '#506563',
  line: '#D6DFD8', edge: '#718784', action: '#06665B', selected: '#DFF3E7',
  hold: '#A13E27', holdBg: '#FCEAE2', accent: '#0B8A7B', muted: '#8FA19B',
};
const FONT = "Georgia, 'Times New Roman', serif";
const SANS = 'Arial, Helvetica, sans-serif';
const MONO = "'DejaVu Sans Mono', ui-monospace, monospace";
const NL = String.fromCharCode(92) + 'n';

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const lines = (text, x, y, step = 20, cls = '') =>
  String(text).split(NL).join(String.fromCharCode(10)).split(String.fromCharCode(10))
    .map((l, i) => `<text x="${x}" y="${y + i * step}" ${cls}>${esc(l)}</text>`).join(String.fromCharCode(10));

function svg(title, body) {
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 900" width="1600" height="900" role="img" aria-label="' + esc(title) + '">',
    '<defs>',
    `<marker id="arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M 0 0 L 10 5 L 0 10 z" fill="${C.ink}"/></marker>`,
    `<marker id="arrow-green" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M 0 0 L 10 5 L 0 10 z" fill="${C.action}"/></marker>`,
    `<marker id="arrow-red" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M 0 0 L 10 5 L 0 10 z" fill="${C.hold}"/></marker>`,
    `<marker id="arrow-muted" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M 0 0 L 10 5 L 0 10 z" fill="${C.edge}"/></marker>`,
    '<filter id="card-shadow" x="-8%" y="-8%" width="116%" height="124%"><feDropShadow dx="0" dy="5" stdDeviation="9" flood-color="#172F30" flood-opacity="0.08"/></filter>',
    '</defs>',
    `<rect width="1600" height="900" fill="${C.paper}"/>`,
    `<rect width="1600" height="8" fill="${C.action}"/>`,
    `<g font-family="${FONT}" fill="${C.ink}"><text x="72" y="82" font-size="30">▥ THIRD TABLE</text>`,
    `<text x="1528" y="80" font-size="15" text-anchor="end" font-family="${MONO}" letter-spacing="2" fill="${C.secondary}">SYNTHETIC EXERCISE</text>`,
    `<text x="72" y="150" font-size="46">${esc(title)}</text></g>`,
    `<line x1="72" y1="176" x2="1528" y2="176" stroke="${C.line}" stroke-width="2"/>`,
    body,
    `<g font-family="${SANS}" font-size="14" fill="${C.secondary}">`,
    `<line x1="72" y1="816" x2="1528" y2="816" stroke="${C.line}" stroke-width="2"/>`,
    `<line x1="92" y1="852" x2="140" y2="852" stroke="${C.ink}" stroke-width="2.5" marker-end="url(#arrow)"/><text x="152" y="857">primary flow</text>`,
    `<line x1="330" y1="852" x2="378" y2="852" stroke="${C.action}" stroke-width="2.5" marker-end="url(#arrow-green)"/><text x="390" y="857">consent / data protection</text>`,
    `<line x1="640" y1="852" x2="688" y2="852" stroke="${C.edge}" stroke-width="2.5" stroke-dasharray="7 5" marker-end="url(#arrow-muted)"/><text x="700" y="857">optional / asynchronous</text>`,
    `<line x1="990" y1="852" x2="1038" y2="852" stroke="${C.hold}" stroke-width="2.5" marker-end="url(#arrow-red)"/><text x="1050" y="857">blocked / escalation</text>`,
    `<text x="1528" y="857" text-anchor="end" fill="${C.hold}">A scoped review cannot certify anonymity.</text>`,
    '</g></svg>',
  ].join(String.fromCharCode(10));
}

const ICONS = {
  user: `<circle cx="0" cy="-13" r="11" fill="none" stroke="${C.ink}" stroke-width="3.2"/><path d="M -22 22 C -22 4, 22 4, 22 22" fill="none" stroke="${C.ink}" stroke-width="3.2" stroke-linecap="round"/>`,
  browser: `<rect x="-27" y="-21" width="54" height="42" rx="5" fill="${C.surface}" stroke="${C.action}" stroke-width="3"/><line x1="-27" y1="-10" x2="27" y2="-10" stroke="${C.action}" stroke-width="2.5"/><circle cx="-19" cy="-15.5" r="2" fill="${C.action}"/><circle cx="-12" cy="-15.5" r="2" fill="${C.action}"/><path d="M -14 2 L 14 2 M -14 10 L 6 10" stroke="${C.secondary}" stroke-width="2.6" stroke-linecap="round"/>`,
  shield: `<path d="M 0 -26 L 23 -17 V 2 C 23 16, 12 24, 0 28 C -12 24, -23 16, -23 2 V -17 Z" fill="${C.selected}" stroke="${C.action}" stroke-width="3"/><path d="M -9 1 L -2 8 L 11 -7" fill="none" stroke="${C.action}" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/>`,
  document: `<path d="M -18 -25 H 9 L 20 -14 V 25 H -18 Z" fill="${C.surface}" stroke="${C.ink}" stroke-width="2.8" stroke-linejoin="round"/><path d="M 9 -25 V -14 H 20" fill="${C.selected}" stroke="${C.ink}" stroke-width="2.4"/><path d="M -10 -3 H 11 M -10 6 H 11 M -10 15 H 4" stroke="${C.secondary}" stroke-width="2.4" stroke-linecap="round"/>`,
  bars: `<rect x="-22" y="-6" width="11" height="30" rx="2" fill="${C.selected}" stroke="${C.action}" stroke-width="2.4"/><rect x="-5.5" y="-22" width="11" height="46" rx="2" fill="${C.action}"/><rect x="11" y="-12" width="11" height="36" rx="2" fill="${C.selected}" stroke="${C.action}" stroke-width="2.4"/><line x1="-28" y1="26" x2="28" y2="26" stroke="${C.ink}" stroke-width="2.6"/>`,
  solver: `<rect x="-24" y="-24" width="48" height="48" rx="6" fill="${C.surface}" stroke="${C.ink}" stroke-width="2.8"/><path d="M -14 -11 H 14 M -14 1 H 14 M -14 13 H 2" stroke="${C.secondary}" stroke-width="2.6" stroke-linecap="round"/><circle cx="13" cy="13" r="6" fill="${C.selected}" stroke="${C.action}" stroke-width="2.4"/>`,
  spark: `<path d="M 0 -26 L 6 -7 L 25 -1 L 6 5 L 0 24 L -6 5 L -25 -1 L -6 -7 Z" fill="${C.selected}" stroke="${C.action}" stroke-width="2.6" stroke-linejoin="round"/>`,
  lock: `<rect x="-19" y="-4" width="38" height="28" rx="4" fill="${C.holdBg}" stroke="${C.hold}" stroke-width="2.8"/><path d="M -11 -4 V -13 A 11 11 0 0 1 11 -13 V -4" fill="none" stroke="${C.hold}" stroke-width="2.8"/><circle cx="0" cy="9" r="3.2" fill="${C.hold}"/><line x1="0" y1="12" x2="0" y2="17" stroke="${C.hold}" stroke-width="2.6"/>`,
  warn: `<path d="M 0 -25 L 26 21 H -26 Z" fill="${C.holdBg}" stroke="${C.hold}" stroke-width="2.8" stroke-linejoin="round"/><line x1="0" y1="-9" x2="0" y2="6" stroke="${C.hold}" stroke-width="3.2" stroke-linecap="round"/><circle cx="0" cy="14" r="2.2" fill="${C.hold}"/>`,
  grid: `<rect x="-24" y="-22" width="48" height="44" rx="4" fill="${C.surface}" stroke="${C.ink}" stroke-width="2.8"/><line x1="-24" y1="-7" x2="24" y2="-7" stroke="${C.line}" stroke-width="2.2"/><line x1="-8" y1="-22" x2="-8" y2="22" stroke="${C.line}" stroke-width="2.2"/><rect x="-5" y="-4" width="10" height="10" rx="2" fill="${C.action}"/>`,
};

function node(x, y, icon, label, { w = 180, h = 145 } = {}) {
  return [
    `<g transform="translate(${x},${y})">`,
    `<rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" rx="16" fill="${C.surface}" stroke="${C.line}" stroke-width="2" filter="url(#card-shadow)"/>`,
    `<circle cx="0" cy="-26" r="37" fill="${C.paper}" stroke="${C.action}" stroke-width="2"/>`,
    `<g transform="translate(0,-26) scale(0.9)">${ICONS[icon]}</g>`,
    lines(label, 0, 36, 20, `font-family="${SANS}" font-size="15" font-weight="bold" fill="${C.ink}" text-anchor="middle"`),
    '</g>',
  ].join(String.fromCharCode(10));
}

function edge(d, color = C.ink, marker = 'arrow', label = '', lx = 0, ly = 0, dash = '') {
  const st = dash ? ` stroke-dasharray="${dash}"` : '';
  const text = label ? `<text x="${lx}" y="${ly}" font-family="${SANS}" font-size="14" font-weight="bold" fill="${color}" text-anchor="middle">${esc(label)}</text>` : '';
  return `<path d="${d}" fill="none" stroke="${color}" stroke-width="2.6"${st} marker-end="url(#${marker})"/>${text}`;
}

function zone(x, y, w, h, title, tint) {
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="18" fill="${tint}" stroke="${C.line}" stroke-width="2"/><text x="${x + 22}" y="${y + 32}" font-family="${MONO}" font-size="13" letter-spacing="1.5" fill="${C.secondary}">${esc(title)}</text>`;
}

const L = (s) => s.join(String.fromCharCode(10));

// ---- View 1: Request flow ----
const v1 = svg('Request flow · consented public evidence, private draft', L([
  zone(56, 210, 448, 570, 'PUBLIC ZONE · CONSENTED', '#EEF6F0'),
  zone(540, 210, 465, 570, 'PUBLISHERS · STRICT CONTRACT', '#FFFFFF'),
  zone(1040, 210, 504, 570, 'PRIVATE WORKSHEET · SEPARATE ORIGIN', '#EEF6F0'),
  node(160, 380, 'user', 'Reviewer', { w: 164, h: 145 }),
  node(380, 380, 'browser', 'Review console' + NL + 'Vercel + CSP', { w: 190, h: 145 }),
  node(270, 660, 'spark', 'Gemini BYOK' + NL + 'router', { w: 180, h: 135 }),
  node(685, 320, 'document', 'Foundation F1', { w: 176, h: 120 }),
  node(685, 480, 'document', 'Community C1, C2', { w: 176, h: 120 }),
  node(685, 640, 'document', 'Archive H1, H2', { w: 176, h: 120 }),
  node(920, 480, 'shield', 'Strict contract' + NL + 'scope matcher', { w: 180, h: 145 }),
  node(1230, 380, 'grid', 'Private worksheet', { w: 198, h: 150 }),
  node(1455, 380, 'solver', 'Exact integer' + NL + 'solver', { w: 152, h: 150 }),
  node(1230, 660, 'bars', 'Draft total' + NL + 'local only', { w: 198, h: 145 }),
  node(1455, 660, 'warn', 'Excluded / blocked' + NL + 'with reason', { w: 152, h: 145 }),
  edge('M 242 380 L 285 380', C.ink, 'arrow', 'question', 264, 360),
  edge('M 380 307 L 590 307', C.action, 'arrow-green', 'consent per origin', 490, 292),
  edge('M 462 360 L 597 455', C.action, 'arrow-green', 'consent', 555, 380),
  edge('M 350 452 C 420 550, 500 670, 597 650', C.edge, 'arrow-muted', 'explicit check', 470, 610, '7 5'),
  edge('M 310 452 C 305 520, 290 565, 270 592', C.edge, 'arrow-muted', 'public chat only', 235, 525, '7 5'),
  edge('M 773 320 C 830 320, 830 440, 830 440', C.ink, 'arrow'),
  edge('M 773 480 L 830 480', C.ink, 'arrow', 'catalogue.json', 800, 460),
  edge('M 773 640 C 830 640, 830 520, 830 520', C.ink, 'arrow'),
  edge('M 1010 455 L 1131 405', C.action, 'arrow-green', 'one-way snapshot', 1080, 405),
  edge('M 1010 515 C 1150 520, 1330 520, 1379 625', C.hold, 'arrow-red', 'mismatch', 1180, 525),
  edge('M 1329 380 L 1379 380', C.ink, 'arrow'),
  edge('M 160 452 L 160 760 L 1130 760 L 1175 700', C.action, 'arrow-green', 'draft entry · stays in this worksheet', 660, 748),
]));

// ---- View 2: Privacy boundary ----
const v2 = svg('Privacy boundary · what crosses, what stays, what is denied', L([
  zone(56, 210, 690, 570, 'PUBLIC ZONE · AGENT-VISIBLE', '#F7F7F1'),
  zone(790, 210, 754, 570, 'PRIVATE ZONE · CROSS-ORIGIN WORKSHEET', '#EEF6F0'),
  node(165, 370, 'user', 'Reviewer', { w: 170, h: 150 }),
  node(390, 370, 'browser', 'Console' + NL + 'no draft fields', { w: 185, h: 150 }),
  node(625, 290, 'shield', '3 read-only' + NL + 'website actions', { w: 180, h: 140 }),
  node(625, 590, 'spark', 'Gemini' + NL + 'router', { w: 180, h: 140 }),
  node(905, 375, 'lock', 'Validated public' + NL + 'snapshot only', { w: 190, h: 150 }),
  node(1185, 375, 'grid', 'Isolated worksheet' + NL + 'CSP hash-pinned', { w: 210, h: 155 }),
  node(1435, 320, 'bars', 'Draft total +' + NL + 'exact solver', { w: 180, h: 140 }),
  node(1435, 590, 'document', 'Redacted method' + NL + 'note', { w: 180, h: 140 }),
  node(1185, 650, 'warn', 'Blocked outbound' + NL + 'postMessage · fetch · storage', { w: 230, h: 110 }),
  edge('M 250 370 L 297 370', C.ink, 'arrow', 'public question', 274, 350),
  edge('M 482 340 L 535 300', C.ink, 'arrow'),
  edge('M 482 420 C 520 470, 520 540, 535 580', C.edge, 'arrow-muted', 'public chat', 550, 505, '7 5'),
  edge('M 482 410 L 810 410', C.action, 'arrow-green', 'validated public snapshot', 645, 392),
  edge('M 250 440 C 450 790, 950 790, 1130 440', C.action, 'arrow-green', 'draft entry · local only', 690, 748),
  edge('M 1000 375 L 1080 375', C.action, 'arrow-green'),
  edge('M 1290 350 L 1345 330', C.ink, 'arrow'),
  edge('M 1290 405 C 1360 470, 1410 520, 1435 520', C.action, 'arrow-green', 'local download', 1400, 480),
  edge('M 1185 430 L 1185 595', C.hold, 'arrow-red', 'outbound denied', 1265, 515),
]));

// ---- View 3: Revision and decision state ----
const v3 = svg('Revision state · immutable snapshots and decision precedence', L([
  node(150, 480, 'document', 'Public snapshot' + NL + 'revision N', { w: 190, h: 155 }),
  node(420, 480, 'shield', 'Monotonic +' + NL + 'strict schema', { w: 190, h: 155 }),
  node(700, 280, 'warn', 'Provenance' + NL + 'conflict', { w: 180, h: 140 }),
  node(700, 480, 'lock', 'Incomplete' + NL + 'known archive retained', { w: 200, h: 140 }),
  node(700, 680, 'grid', 'Exact feasible' + NL + 'set B', { w: 190, h: 145 }),
  node(1010, 680, 'solver', '|B| < rule?', { w: 170, h: 140 }),
  node(1320, 320, 'warn', 'Already exposed' + NL + 'escalate', { w: 200, h: 145 }),
  node(1320, 680, 'bars', 'Exact / band /' + NL + 'threshold / withhold', { w: 210, h: 145 }),
  edge('M 245 480 L 325 480', C.ink, 'arrow'),
  edge('M 515 440 C 570 340, 610 300, 610 290', C.hold, 'arrow-red', 'stale / malformed', 570, 345),
  edge('M 515 480 L 600 480', C.edge, 'arrow-muted', 'missing known fact', 558, 460, '7 5'),
  edge('M 515 525 C 570 620, 610 665, 605 670', C.ink, 'arrow', 'accepted', 570, 610),
  edge('M 795 680 L 925 680', C.ink, 'arrow'),
  edge('M 1095 645 C 1180 480, 1230 360, 1220 340', C.hold, 'arrow-red', 'yes', 1160, 465),
  edge('M 1095 680 L 1215 680', C.ink, 'arrow', 'no', 1155, 660),
]));

// ---- Thumbnail ----
const thumb = L([
  '<?xml version="1.0" encoding="UTF-8"?>',
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 900" width="1600" height="900" role="img" aria-label="Third Table: 18, 1, 7, 3 possible Grade 7 counts">',
  '<defs>',
  '<linearGradient id="paper" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F7F7F1"/><stop offset="1" stop-color="#EFEFE6"/></linearGradient>',
  '<linearGradient id="accent" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#06665B"/><stop offset="1" stop-color="#0B8A7B"/></linearGradient>',
  '<filter id="shadow" x="-10%" y="-10%" width="120%" height="130%"><feDropShadow dx="0" dy="8" stdDeviation="14" flood-color="#172F30" flood-opacity="0.10"/></filter>',
  '</defs>',
  '<rect width="1600" height="900" fill="url(#paper)"/><rect width="1600" height="12" fill="url(#accent)"/>',
  `<g font-family="${FONT}" fill="${C.ink}"><text x="90" y="112" font-size="30">▥ THIRD TABLE</text>`,
  `<text x="1510" y="112" font-size="15" text-anchor="end" font-family="${MONO}" letter-spacing="3" fill="${C.secondary}">SYNTHETIC EXERCISE</text>`,
  '<text x="90" y="222" font-size="68">What would this report reveal?</text>',
  `<text x="90" y="278" font-size="23" fill="${C.secondary}" font-family="${SANS}">Exact disclosure analysis against public evidence — private draft stays in the worksheet</text></g>`,
  '<g filter="url(#shadow)">',
  `<rect x="90" y="340" width="331" height="390" rx="18" fill="#FFFFFF" stroke="${C.line}" stroke-width="2"/>`,
  `<rect x="423" y="340" width="331" height="390" rx="18" fill="#FFFFFF" stroke="${C.line}" stroke-width="2"/>`,
  `<rect x="756" y="340" width="331" height="390" rx="18" fill="#FFFFFF" stroke="${C.line}" stroke-width="2"/>`,
  `<rect x="1089" y="340" width="421" height="390" rx="18" fill="#FFFFFF" stroke="${C.line}" stroke-width="2"/></g>`,
  `<g font-family="${FONT}" font-size="150" text-anchor="middle" fill="${C.ink}">`,
  `<text x="255" y="510">18</text><text x="588" y="510" fill="${C.hold}">1</text>`,
  `<text x="921" y="510" fill="${C.action}">7</text><text x="1299" y="510" fill="${C.hold}">3</text></g>`,
  `<g font-family="${SANS}" font-size="20" fill="${C.ink}" text-anchor="middle">`,
  '<text x="255" y="572" font-weight="bold">Before publication</text><text x="588" y="572" font-weight="bold">Exact total</text>',
  '<text x="921" y="572" font-weight="bold">Threshold alternative</text><text x="1299" y="572" font-weight="bold">After archive discovery</text></g>',
  `<g font-family="${SANS}" font-size="17" fill="${C.secondary}" text-anchor="middle">`,
  '<text x="255" y="608">possible Grade 7 counts</text><text x="588" y="608">one exact value</text>',
  '<text x="921" y="608">possibilities retained</text><text x="1299" y="608">earlier decision withdrawn</text></g>',
  `<g><rect x="140" y="648" width="230" height="10" rx="5" fill="${C.selected}"/><rect x="140" y="648" width="230" height="10" rx="5" fill="${C.action}"/>`,
  `<rect x="473" y="648" width="230" height="10" rx="5" fill="${C.selected}"/><rect x="473" y="648" width="13" height="10" rx="5" fill="${C.hold}"/>`,
  `<rect x="806" y="648" width="230" height="10" rx="5" fill="${C.selected}"/><rect x="806" y="648" width="90" height="10" rx="5" fill="${C.action}"/>`,
  `<rect x="1139" y="648" width="320" height="10" rx="5" fill="${C.selected}"/><rect x="1139" y="648" width="38" height="10" rx="5" fill="${C.hold}"/></g>`,
  '<g transform="translate(90,748)">',
  `<rect x="0" y="14" width="18" height="26" rx="3" fill="${C.selected}" stroke="${C.action}" stroke-width="2"/><rect x="26" y="2" width="18" height="38" rx="3" fill="${C.action}"/>`,
  `<rect x="52" y="10" width="18" height="30" rx="3" fill="${C.selected}" stroke="${C.action}" stroke-width="2"/><line x1="-6" y1="42" x2="82" y2="42" stroke="${C.ink}" stroke-width="2.4"/></g>`,
  `<line x1="90" y1="800" x2="1510" y2="800" stroke="${C.line}" stroke-width="2"/>`,
  `<g font-family="${SANS}" font-size="18" fill="${C.secondary}"><text x="90" y="844">Independent public evidence · consent before contact · private calculation · exact integer solver</text>`,
  `<text x="1510" y="844" text-anchor="end" fill="${C.hold}">A scoped review cannot certify anonymity.</text></g></svg>`,
]);

for (const [name, content] of Object.entries({
  '01-request-flow.svg': v1,
  '02-privacy-boundary.svg': v2,
  '03-revision-state.svg': v3,
  'thumbnail.svg': thumb,
})) {
  writeFileSync(join(OUT, name), content, 'utf8');
  console.log(`wrote ${name} (${Buffer.byteLength(content)} bytes, pure vector)`);
}

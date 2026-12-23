// Third Table · multi-origin development server.
// Serves the console, the private worksheet and each publisher as a separate
// origin (distinct ports), with the headers the deployment matrix requires:
// CORS on public catalogue files, frame-ancestors on the worksheet, and no
// caching of private content. Every request is appended to a per-origin log so
// consent tests can be verified at the network level, not just in the UI.

import { createServer } from 'node:http';
import { appendFile, mkdir, readFile, stat } from 'node:fs/promises';
import { extname, join, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const LOG_DIR = process.env.TT_LOG_DIR || join(ROOT, '.logs');
const CONSOLE_ORIGIN = 'http://127.0.0.1:8080';
const WORKSHEET_ORIGIN = 'http://localhost:8090';

const SITES = [
  {
    name: 'console', port: 8080, dir: '.', cors: null,
    allowlist: new Set([
      '/', '/index.html', '/style.css', '/console.mjs', '/assistant.css', '/site.js', '/site-actions.js',
      '/shared/config.mjs', '/shared/release-contract.mjs',
      '/agent-manifest.json', '/agent-mcp.json', '/links.json', '/release_review.network.json',
    ]),
    prefixes: ['/runtime/', '/bridge/', '/.well-known/'],
  },
  { name: 'worksheet', port: 8090, dir: 'worksheet', cors: null, worksheet: true },
  { name: 'foundation', port: 8081, dir: 'sites/foundation', cors: CONSOLE_ORIGIN },
  { name: 'community', port: 8082, dir: 'sites/community', cors: CONSOLE_ORIGIN },
  { name: 'archive', port: 8083, dir: 'sites/archive', cors: CONSOLE_ORIGIN },
  { name: 'clinic', port: 8084, dir: 'sites/clinic', cors: CONSOLE_ORIGIN },
];

const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.md': 'text/markdown; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.svg': 'image/svg+xml',
};

const CONSOLE_CSP = [
  "default-src 'self'",
  "script-src 'self'",
  "style-src 'self' 'unsafe-inline'",
  `connect-src 'self' http://127.0.0.1:11434 ${CONSOLE_ORIGIN} http://127.0.0.1:8081 http://127.0.0.1:8082 http://127.0.0.1:8083 http://127.0.0.1:8084 https://generativelanguage.googleapis.com https://openrouter.ai`,
  `frame-src 'self' ${WORKSHEET_ORIGIN} http://127.0.0.1:8081 http://127.0.0.1:8082 http://127.0.0.1:8083`,
  "img-src 'self' data:",
  "font-src 'self'",
  "worker-src 'self' blob:",
  "base-uri 'none'",
  "form-action 'none'",
  "frame-ancestors 'none'",
].join('; ');

const PUBLIC_AGENT_FILES = new Set([
  '/agent-manifest.json', '/agent-mcp.json', '/links.json', '/release_review.network.json',
  '/.well-known/nsdeploy.json', '/.well-known/nsdeploy-agent.json',
]);

const HEADERS = {
  'Referrer-Policy': 'no-referrer',
  'X-Content-Type-Options': 'nosniff',
  'Cache-Control': 'no-store',
};

async function logRequest(site, line) {
  await mkdir(LOG_DIR, { recursive: true });
  await appendFile(join(LOG_DIR, `${site.name}.log`), `${new Date().toISOString()} ${line}\n`);
}

function safeResolve(base, pathname) {
  const decoded = decodeURIComponent(pathname.split('?')[0]);
  const target = decoded.endsWith('/') ? `${decoded}index.html` : decoded;
  const full = resolve(base, `.${target.startsWith('/') ? target : `/${target}`}`);
  if (full !== base && !full.startsWith(base + sep)) return null;
  return full;
}

function startSite(site) {
  const base = resolve(ROOT, site.dir);
  const server = createServer(async (req, res) => {
    const method = req.method || 'GET';
    if (method !== 'GET' && method !== 'HEAD') {
      res.writeHead(405, { ...HEADERS, Allow: 'GET, HEAD' });
      res.end('Method not allowed');
      await logRequest(site, `${method} ${req.url} 405`);
      return;
    }
    const pathname = (req.url || '/').split('?')[0];
    const allowed = !site.allowlist || site.allowlist.has(pathname) || (site.prefixes || []).some((prefix) => pathname.startsWith(prefix));
    if (!allowed) {
      res.writeHead(404, HEADERS);
      res.end('Not found');
      await logRequest(site, `${method} ${req.url} 404 (not in allowlist)`);
      return;
    }
    const file = safeResolve(base, pathname);
    if (!file) {
      res.writeHead(403, HEADERS);
      res.end('Forbidden');
      await logRequest(site, `${method} ${req.url} 403`);
      return;
    }
    try {
      const info = await stat(file);
      if (!info.isFile()) throw new Error('not a file');
      const body = await readFile(file);
      const headers = { ...HEADERS, 'Content-Type': TYPES[extname(file).toLowerCase()] || 'application/octet-stream', 'Content-Length': body.length };
      if (site.cors) {
        headers['Access-Control-Allow-Origin'] = site.cors;
        headers.Vary = 'Origin';
        headers['Access-Control-Allow-Methods'] = 'GET, HEAD';
      }
      if (site.name === 'console' && PUBLIC_AGENT_FILES.has(pathname)) {
        headers['Access-Control-Allow-Origin'] = '*';
      }
      if (pathname.endsWith('/runtime/sandbox-worker.js')) {
        headers['Content-Security-Policy'] = "default-src 'none'; script-src blob:; connect-src 'none'; worker-src 'none'";
      }
      if (site.worksheet) {
        headers['Content-Security-Policy'] = `frame-ancestors ${CONSOLE_ORIGIN}`;
      }
      if (site.name === 'console') headers['Content-Security-Policy'] = CONSOLE_CSP;
      res.writeHead(200, headers);
      if (method === 'HEAD') res.end(); else res.end(body);
      await logRequest(site, `${method} ${req.url} 200${req.headers.origin ? ` origin=${req.headers.origin}` : ''}${req.headers.referer ? ` referer=${req.headers.referer}` : ''}`);
    } catch {
      res.writeHead(404, HEADERS);
      res.end('Not found');
      await logRequest(site, `${method} ${req.url} 404`);
    }
  });
  server.listen(site.port, '127.0.0.1', () => {
    console.log(`${site.name.padEnd(11)} http://127.0.0.1:${site.port}/  (${site.dir})`);
  });
  server.on('error', (error) => {
    console.error(`${site.name}: ${error.message}`);
    process.exitCode = 1;
  });
  return server;
}

console.log(`Serving ${SITES.length} origins from ${ROOT}`);
console.log(`Request logs: ${LOG_DIR}`);
for (const site of SITES) startSite(site);

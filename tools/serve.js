// 이 컴퓨터에서만 미리 보기: node tools/serve.js  →  http://localhost:4173
'use strict';
const http = require('http'), fs = require('fs'), path = require('path'), ROOT = path.join(__dirname, '..');
const T = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.webp': 'image/webp', '.mp4': 'video/mp4', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml' };
http.createServer((q, r) => {
  let p; try { p = decodeURIComponent(new URL(q.url, 'http://x').pathname); } catch (e) { r.writeHead(400).end(); return; } if (p.endsWith('/')) p += 'index.html';
  const f = path.normalize(path.join(ROOT, p)); if (!f.startsWith(ROOT + path.sep)) { r.writeHead(403).end(); return; }
  fs.readFile(f, (e, d) => { if (e) { r.writeHead(404).end('없는 쪽이에요'); return; } const g = /^bytes=(\d+)-(\d*)$/.exec(q.headers.range || ''); if (g) { const a = +g[1], b = Math.min(d.length - 1, g[2] ? +g[2] : d.length - 1); r.writeHead(206, { 'Content-Type': T[path.extname(f)] || 'application/octet-stream', 'Content-Range': `bytes ${a}-${b}/${d.length}`, 'Accept-Ranges': 'bytes' }).end(d.subarray(a, b + 1)); return; } r.writeHead(200, { 'Content-Type': T[path.extname(f)] || 'application/octet-stream', 'Cache-Control': 'no-store' }).end(d); });
}).listen(4173, '127.0.0.1', () => console.log('http://localhost:4173'));

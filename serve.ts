// Tiny static server for playing Lantern Ledger locally: node serve.ts
// Then open http://localhost:8080 (game/ only, no network beyond localhost).
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(fileURLToPath(new URL('.', import.meta.url)), 'game');
const types: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.svg': 'image/svg+xml',
};

createServer(async (req, res) => {
  const path = normalize(decodeURIComponent((req.url || '/').split('?')[0]));
  const rel = path === '/' || path === '.' ? 'index.html' : path.replace(/^[/\\]+/, '');
  if (rel.includes('..')) { res.writeHead(403).end('forbidden'); return; }
  try {
    const body = await readFile(join(root, rel));
    const ext = rel.slice(rel.lastIndexOf('.'));
    res.writeHead(200, { 'content-type': types[ext] || 'application/octet-stream' });
    res.end(body);
  } catch {
    res.writeHead(404).end('not found');
  }
}).listen(8080, () => console.log('Lantern Ledger at http://localhost:8080'));

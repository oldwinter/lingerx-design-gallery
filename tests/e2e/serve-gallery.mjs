#!/usr/bin/env node
import fs from 'node:fs/promises';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, '..', '..');

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.webp': 'image/webp',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.md': 'text/markdown; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.woff2': 'font/woff2',
};

function parsePort(argv) {
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === '--port' && argv[i + 1]) {
      return Number(argv[i + 1]);
    }
    if (arg.startsWith('--port=')) {
      return Number(arg.slice('--port='.length));
    }
  }
  return Number(process.env.PORT ?? 4173);
}

const port = parsePort(process.argv.slice(2));
if (!Number.isInteger(port) || port < 0 || port > 65535) {
  console.error(`[serve-gallery] Invalid port: ${port}`);
  process.exit(2);
}

const server = http.createServer(async (req, res) => {
  try {
    if (req.method !== 'GET' && req.method !== 'HEAD') {
      res.writeHead(405, { Allow: 'GET, HEAD' });
      res.end('Method Not Allowed');
      return;
    }

    const reqUrl = new URL(req.url || '/', 'http://127.0.0.1');
    let relPath;
    try {
      relPath = decodeURIComponent(reqUrl.pathname).replace(/^\/+/, '');
    } catch {
      res.writeHead(400);
      res.end('Bad Request');
      return;
    }

    if (!relPath || relPath.endsWith('/')) {
      relPath += 'index.html';
    }

    const fullPath = path.resolve(REPO_ROOT, relPath);
    if (fullPath !== REPO_ROOT && !fullPath.startsWith(REPO_ROOT + path.sep)) {
      res.writeHead(403);
      res.end('Forbidden');
      return;
    }

    let stat;
    try {
      stat = await fs.stat(fullPath);
    } catch {
      res.writeHead(404);
      res.end('Not Found');
      return;
    }

    const targetPath = stat.isDirectory() ? path.join(fullPath, 'index.html') : fullPath;
    let body;
    try {
      body = await fs.readFile(targetPath);
    } catch {
      res.writeHead(404);
      res.end('Not Found');
      return;
    }

    const ext = path.extname(targetPath).toLowerCase();
    res.writeHead(200, {
      'Content-Type': MIME_TYPES[ext] ?? 'application/octet-stream',
      'Content-Length': String(body.byteLength),
      'Cache-Control': 'no-store',
    });

    if (req.method === 'HEAD') {
      res.end();
      return;
    }
    res.end(body);
  } catch (err) {
    res.writeHead(500);
    res.end(err instanceof Error ? err.message : String(err));
  }
});

server.on('error', (err) => {
  console.error(`[serve-gallery] Server error: ${err.message}`);
  process.exit(1);
});

server.listen(port, '127.0.0.1', () => {
  const addr = server.address();
  const actualPort = typeof addr === 'object' && addr ? addr.port : port;
  console.log(`[serve-gallery] Listening on http://127.0.0.1:${actualPort}/`);
});

function shutdown() {
  server.closeAllConnections?.();
  server.close(() => process.exit(0));
  setTimeout(() => process.exit(0), 1000).unref();
}

process.on('SIGTERM', shutdown);
process.on('SIGINT', shutdown);

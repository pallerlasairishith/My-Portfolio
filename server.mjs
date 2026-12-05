import http from 'node:http';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const useDist = process.argv.includes('--dist');
const ROOT_DIR = useDist ? path.join(__dirname, 'dist') : __dirname;
const DEFAULT_PORT = Number(process.env.PORT) || (useDist ? 4173 : 5173);
const HOST = process.env.HOST || '127.0.0.1';
const MAX_PORT_RETRIES = 10;

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
};

function createAppServer() {
  return http.createServer(async (req, res) => {
    try {
      const reqUrl = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`);
      let relPath = decodeURIComponent(reqUrl.pathname);
      if (relPath === '/') relPath = '/index.html';

      const resolved = path.resolve(ROOT_DIR, '.' + relPath);
      if (!resolved.startsWith(ROOT_DIR)) {
        res.writeHead(403, { 'Content-Type': 'text/plain' });
        res.end('Forbidden');
        return;
      }

      const stat = await fs.stat(resolved).catch(() => null);
      if (!stat || !stat.isFile()) {
        res.writeHead(404, { 'Content-Type': 'text/plain' });
        res.end('Not found');
        return;
      }

      const ext = path.extname(resolved).toLowerCase();
      const contentType = MIME_TYPES[ext] || 'application/octet-stream';
      const data = await fs.readFile(resolved);

      res.writeHead(200, {
        'Content-Type': contentType,
        'Cache-Control': 'no-cache',
      });
      res.end(data);
    } catch {
      res.writeHead(500, { 'Content-Type': 'text/plain' });
      res.end('Internal server error');
    }
  });
}

function listenWithFallback(port, attempt = 0) {
  const server = createAppServer();

  server.once('error', (err) => {
    if (err.code === 'EADDRINUSE' && !process.env.PORT && attempt < MAX_PORT_RETRIES) {
      const nextPort = port + 1;
      console.warn(`Port ${port} is in use, trying ${nextPort}...`);
      listenWithFallback(nextPort, attempt + 1);
      return;
    }
    console.error(`Failed to start server on ${HOST}:${port}: ${err.message}`);
    process.exit(1);
  });

  server.listen(port, HOST, () => {
    const modeLabel = useDist ? 'preview (dist)' : 'dev';
    console.log(`3D Portfolio [${modeLabel}] running at http://${HOST}:${port}`);
  });
}

listenWithFallback(DEFAULT_PORT);

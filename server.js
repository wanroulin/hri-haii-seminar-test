import http from 'http';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = process.env.PORT || 3000;

const MIME_TYPES = {
  '.html': 'text/html; charset=UTF-8',
  '.css': 'text/css; charset=UTF-8',
  '.js': 'application/javascript; charset=UTF-8',
  '.json': 'application/json; charset=UTF-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon'
};

const server = http.createServer((req, res) => {
  // Parse URL
  const parsedUrl = new URL(req.url, `http://${req.headers.host}`);
  let pathname = parsedUrl.pathname;

  // URL alias mapping
  if (pathname === '/' || pathname === '') {
    pathname = '/index.html';
  } else if (pathname === '/admin') {
    pathname = '/admin.html';
  }

  const safePath = path.normalize(path.join(__dirname, pathname));

  // Security check: ensure path stays within project directory
  if (!safePath.startsWith(__dirname)) {
    res.writeHead(403, { 'Content-Type': 'text/plain; charset=UTF-8' });
    res.end('403 Forbidden: 拒絕存取');
    return;
  }

  fs.stat(safePath, (err, stats) => {
    if (err || !stats.isFile()) {
      // Try appending .html
      const htmlPath = safePath + '.html';
      if (fs.existsSync(htmlPath)) {
        serveFile(htmlPath, '.html', res);
        return;
      }
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=UTF-8' });
      res.end(`404 Not Found: 找不到資源 (${pathname})`);
      return;
    }

    const ext = path.extname(safePath).toLowerCase();
    serveFile(safePath, ext, res);
  });
});

function serveFile(filePath, ext, res) {
  const contentType = MIME_TYPES[ext] || 'application/octet-stream';
  fs.readFile(filePath, (err, data) => {
    if (err) {
      res.writeHead(500, { 'Content-Type': 'text/plain; charset=UTF-8' });
      res.end('500 Internal Server Error');
      return;
    }
    res.writeHead(200, {
      'Content-Type': contentType,
      'Cache-Control': 'no-cache, no-store, must-revalidate'
    });
    res.end(data);
  });
}

server.listen(PORT, () => {
  console.log(`=======================================================`);
  console.log(` 人機互動實驗平台 (HRI/HAII Academic Experiment Platform)`);
  console.log(` 服務已就緒 (零外部相依，完全離線支援)`);
  console.log(` - 受試者實驗網址: http://localhost:${PORT}`);
  console.log(` - 研究者後台網址: http://localhost:${PORT}/admin`);
  console.log(` - 測試參數範例:   http://localhost:${PORT}/?group=A&modeOrder=1`);
  console.log(`=======================================================`);
});

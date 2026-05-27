const express = require('express');
const path    = require('path');
const fs      = require('fs');

const app  = express();
const PORT = process.env.PORT || 3000;

// ─────────────────────────────────────────────────────────────────────────────
// CORS + SharedArrayBuffer headers — applied to EVERY response.
//
// Edge (and Chrome) require Cross-Origin-Opener-Policy +
// Cross-Origin-Embedder-Policy to be set on the top-level document before
// SharedArrayBuffer (used by EmulatorJS WASM threads) is available.
// Without these, Edge throws a NetworkError when the blob tab tries to fetch.
// ─────────────────────────────────────────────────────────────────────────────
app.use((_req, res, next) => {
  res.setHeader('Cross-Origin-Opener-Policy',   'same-origin');
  res.setHeader('Cross-Origin-Embedder-Policy', 'require-corp');
  res.setHeader('Cross-Origin-Resource-Policy', 'cross-origin');
  res.setHeader('Access-Control-Allow-Origin',  '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, HEAD, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Range, Content-Type');
  res.setHeader('Access-Control-Expose-Headers','Content-Range, Content-Length, Accept-Ranges');
  next();
});

// Handle OPTIONS preflight
app.options('*', (_req, res) => res.sendStatus(204));

// Static frontend
app.use(express.static(path.join(__dirname, 'public'), {
  maxAge: '1d',
  etag: true,
  setHeaders: (res) => {
    // Static assets also need COEP-compatible headers
    res.setHeader('Cross-Origin-Resource-Policy', 'cross-origin');
  }
}));

// ─────────────────────────────────────────────────────────────────────────────
// ROM endpoint — range-request + blob-safe headers
// ─────────────────────────────────────────────────────────────────────────────
const ROM_PATH = path.join(__dirname, 'rom', 'acww.nds');

app.get('/rom/acww.nds', (req, res) => {
  if (!fs.existsSync(ROM_PATH)) {
    return res.status(404).send('ROM not found');
  }

  const stat  = fs.statSync(ROM_PATH);
  const total = stat.size;

  res.setHeader('Content-Type',  'application/octet-stream');
  res.setHeader('Accept-Ranges', 'bytes');
  res.setHeader('Cache-Control', 'public, max-age=604800, immutable');

  const rangeHeader = req.headers.range;
  if (rangeHeader) {
    const [startStr, endStr] = rangeHeader.replace(/bytes=/, '').split('-');
    const start     = parseInt(startStr, 10);
    const end       = endStr ? parseInt(endStr, 10) : total - 1;
    const chunkSize = end - start + 1;

    res.setHeader('Content-Range',  `bytes ${start}-${end}/${total}`);
    res.setHeader('Content-Length', chunkSize);
    res.status(206);
    fs.createReadStream(ROM_PATH, { start, end }).pipe(res);
  } else {
    res.setHeader('Content-Length', total);
    fs.createReadStream(ROM_PATH, { highWaterMark: 1024 * 1024 }).pipe(res);
  }
});

app.get('*', (_req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(PORT, () => {
  console.log(`🌿 Animal Crossing: Wild World running on port ${PORT}`);
});

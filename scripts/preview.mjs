import {createReadStream} from 'node:fs';
import {stat} from 'node:fs/promises';
import {createServer} from 'node:http';
import path from 'node:path';
import {createGzip} from 'node:zlib';
import env from '@next/env';

env.loadEnvConfig(process.cwd());
const port = Number(process.env.PORT || 4173);
const root = path.resolve('out');
const base = process.env.NEXT_PUBLIC_BASE_PATH || '';
const types = {'.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.txt': 'text/plain; charset=utf-8',
  '.json': 'application/json', '.xml': 'application/xml', '.svg': 'image/svg+xml', '.png': 'image/png',
  '.webp': 'image/webp', '.jpg': 'image/jpeg', '.woff': 'font/woff', '.woff2': 'font/woff2'};

async function fileFor(request) {
  const name = decodeURIComponent(new URL(request.url, 'http://127.0.0.1').pathname);
  if (base && name !== base && !name.startsWith(base + '/')) return null;
  let file = path.resolve(root, '.' + (name.slice(base.length) || '/'));
  if (file !== root && !file.startsWith(root + path.sep)) return null;
  const entry = await stat(file).catch(() => undefined);
  if (entry?.isDirectory()) file = path.join(file, 'index.html');
  if (entry?.isFile() || (await stat(file).catch(() => undefined))?.isFile()) return file;
  return null;
}

createServer(async (request, response) => {
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    response.writeHead(405, {Allow: 'GET, HEAD'}).end();
    return;
  }
  let file;
  try { file = await fileFor(request); } catch {}
  const status = file ? 200 : 404;
  file ||= path.join(root, '404.html');
  const entry = await stat(file).catch(() => undefined);
  if (!entry?.isFile()) {
    response.writeHead(404).end('Build the static site first with npm run build.');
    return;
  }
  const type = types[path.extname(file)] || 'application/octet-stream';
  const gzip = /^(text\/|application\/(json|xml))/.test(type) && /\bgzip\b/.test(request.headers['accept-encoding'] || '');
  const immutable = path.relative(root, file).startsWith('_next' + path.sep + 'static' + path.sep);
  response.writeHead(status, {'Content-Type': type, Vary: 'Accept-Encoding',
    'Cache-Control': immutable ? 'public, max-age=31536000, immutable' : 'no-cache',
    ...(gzip ? {'Content-Encoding': 'gzip'} : {'Content-Length': entry.size})});
  if (request.method === 'HEAD') response.end();
  else {
    const stream = createReadStream(file);
    if (gzip) stream.pipe(createGzip()).pipe(response);
    else stream.pipe(response);
  }
}).listen(port, '127.0.0.1', () => console.log('Local preview at http://127.0.0.1:' + port + base + '/'));

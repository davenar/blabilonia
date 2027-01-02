/**
 * Local server for the app. Used by the tests and by hand (npm run serve).
 * Each "copy" (/c/<name>/) is a separate app that can publish new files over itself, like an artifact.
 */
import { readFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname } from 'node:path';
import { published } from './published.mjs';

const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.md': 'text/markdown' };
/** @type {Record<string, Record<string, string>>} */
const copies = {};
const port = Number(process.env.PORT || 4173);
createServer(async (req, res) => {
  const url = new URL(req.url, 'http://x'), m = /^\/c\/([\w-]+)\/(.*)$/.exec(url.pathname), copy = m?.[1], path = (m ? m[2] : url.pathname.slice(1)) || 'index.html';
  if (req.method === 'POST' && copy) {
    // Without this a character split between two pieces would be spoilt.
    req.setEncoding('utf8');
    let body = '';
    for await (const c of req) body += c;
    copies[copy] = { ...copies[copy], ...JSON.parse(body) };
    return res.end('ok');
  }
  const own = copies[copy]?.[path], file = published()[path];
  if (own === undefined && !file) { res.statusCode = 404; return res.end('not found'); }
  res.setHeader('content-type', (TYPES[extname(path)] || 'application/octet-stream') + '; charset=utf-8');
  res.setHeader('cache-control', 'no-store');
  res.end(own ?? readFileSync(file));
}).listen(port, () => console.log(`http://localhost:${port}/`));

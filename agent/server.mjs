import { readFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { DatabaseSync } from 'node:sqlite';

import { createHandler, makeBudget, visitor } from './handler.mjs';

export function createLimits(filename, key) {
  const db = new DatabaseSync(filename);
  const budget = makeBudget(
    (sql, ...args) => db.prepare(sql).all(...args),
    (fn) => {
      db.exec('BEGIN IMMEDIATE');
      try {
        const result = fn();
        db.exec('COMMIT');
        return result;
      } catch (error) {
        db.exec('ROLLBACK');
        throw error;
      }
    },
  );
  return (ip, now = Date.now()) => budget(visitor(ip, key, now), now);
}

export function createApi({ documents, key, origin, ask }) {
  if (!key || !documents.length || new URL(origin).origin !== origin)
    throw new Error('Check the server configuration');
  const handle = createHandler(documents);
  const limit = createLimits(':memory:', key);
  return createServer({ requestTimeout: 10000, headersTimeout: 8000 }, async (req, res) => {
    const controller = new AbortController();
    res.on('close', () => controller.abort());
    const result = await handle(
      {
        method: req.method,
        path: req.url,
        headers: new Headers(req.headers),
        body: req,
        ip: req.socket.remoteAddress,
        signal: controller.signal,
      },
      { origin, key, limit, ask },
    );
    for (const [name, value] of result.headers) res.setHeader(name, value);
    res.writeHead(result.status);
    res.end(await result.text());
  });
}

if (import.meta.main) {
  const { documents } = JSON.parse(
    readFileSync(new URL('../dist/portfolio-context.json', import.meta.url), 'utf8'),
  );
  const api = createApi({
    documents,
    key: process.env.ALEPH_API_KEY,
    origin: process.env.PORTFOLIO_ORIGIN ?? 'http://127.0.0.1:4321',
  });
  api.listen(4372, '127.0.0.1', () =>
    console.log('Portfolio API listening on port', api.address().port),
  );
}

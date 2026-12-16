import { createHmac } from 'node:crypto';

import { askAleph, createIndex } from './aleph.mjs';

// Both the local preview and the Worker use SQLite. Only counters and a daily
// pseudonym for each address reach storage, never questions or model responses.
export function makeBudget(exec, transaction) {
  exec('CREATE TABLE IF NOT EXISTS usage (id TEXT PRIMARY KEY, expires INTEGER, count INTEGER)');
  return (id, now) =>
    transaction(() => {
      const minute = Math.floor(now / 60000);
      const day = Math.floor(now / 86400000);
      const limits = [
        ['minute/' + id, 4, (minute + 1) * 60000],
        ['day/' + id, 20, (day + 1) * 86400000],
        ['total', 100, (day + 1) * 86400000],
      ];
      exec('DELETE FROM usage WHERE expires <= ?', now);
      for (const [name, max, expires] of limits) {
        const count = exec('SELECT count FROM usage WHERE id = ?', name)[0]?.count ?? 0;
        if (count >= max) return Math.ceil((expires - now) / 1000);
      }
      for (const [name, , expires] of limits) {
        exec(
          'INSERT INTO usage VALUES (?, ?, 1) ON CONFLICT(id) DO UPDATE SET count=count+1',
          name,
          expires,
        );
      }
      return 0;
    });
}

export function visitor(ip, key, now) {
  return createHmac('sha256', key)
    .update(Math.floor(now / 86400000) + '/' + ip)
    .digest('hex');
}

export function createHandler(documents) {
  const retrieve = createIndex(documents);
  return async function handle(
    { method, path, headers, body, ip, signal },
    { key, origin, limit, ask = askAleph },
  ) {
    const outgoing = new Headers({
      'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff',
    });
    const reply = (status, payload) =>
      payload
        ? Response.json(payload, { status, headers: outgoing })
        : new Response(null, { status, headers: outgoing });
    if (path === '/health' && method === 'GET')
      return reply(200, { ok: Boolean(key && documents.length) });
    if (path !== '/ask') return reply(404);
    if (!origin || headers.get('origin') !== origin) return reply(403);
    outgoing.set('Access-Control-Allow-Origin', origin);
    outgoing.set('Vary', 'Origin');
    if (method === 'OPTIONS') {
      outgoing.set('Access-Control-Allow-Methods', 'POST');
      outgoing.set('Access-Control-Allow-Headers', 'Content-Type');
      return reply(204);
    }
    if (method !== 'POST') return reply(405);
    if (headers.get('content-type')?.split(';')[0] !== 'application/json') return reply(415);
    if (!ip || !key || !documents.length) return reply(503);
    if (Number(headers.get('content-length')) > 2048) return reply(413);
    let input;
    try {
      let raw = '';
      const decoder = new TextDecoder();
      for await (const chunk of body) {
        if (chunk.length > 2048) return reply(413);
        raw += typeof chunk === 'string' ? chunk : decoder.decode(chunk, { stream: true });
        if (raw.length > 2048) return reply(413);
      }
      input = JSON.parse(raw + decoder.decode());
    } catch {
      return reply(400);
    }
    if (
      typeof input?.question !== 'string' ||
      !input.question.trim() ||
      input.question.length > 240
    )
      return reply(400);
    if (input.previous !== undefined && !documents.some(({ url }) => url === input.previous))
      return reply(400);

    const question = input.question.trim();
    const previous = input.previous;
    try {
      const retry = await limit(ip);
      if (retry) {
        outgoing.set('Retry-After', String(retry));
        return reply(429);
      }
      const result = await ask({
        question,
        previous,
        passages: retrieve(question, previous),
        key,
        signal: AbortSignal.any([signal, AbortSignal.timeout(22000)]),
      });
      return reply(200, result);
    } catch {
      // Never forward details of a provider error or an upstream request to a visitor.
      return reply(502);
    }
  };
}

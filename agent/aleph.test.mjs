import assert from 'node:assert/strict';
import { ServerResponse } from 'node:http';
import { Readable } from 'node:stream';
import { test } from 'node:test';

import { askAleph, createIndex } from './aleph.mjs';
import { createApi, createLimits } from './server.mjs';

const origin = 'https://portfolio.example';
const key = 'test-key';
const documents = [
  { title: 'Bio', url: '/#home-about', text: 'I study languages.' },
  { title: 'Parser', url: '/projects/parser/', text: 'I wrote the parser in Rust.' },
];

function completion(content) {
  return globalThis.Response.json({
    choices: [{ finish_reason: 'stop', message: { content: JSON.stringify(content) } }],
  });
}

test('named articles outrank overviews and a follow-up keeps only the cited article', () => {
  const ctxhelm = '/projects/ctxhelm/';
  const retrieve = createIndex([
    {
      title: 'Explore projects',
      url: '/projects/',
      text: 'I built ctxhelm, Text2Schema and Scoped Memory.',
    },
    { title: 'Container runtime', url: '/projects/runtime/', text: 'It was written in Go.' },
    { title: 'Context compiler', url: ctxhelm, text: 'I built it to find relevant files.' },
    { title: 'Context compiler', url: ctxhelm, text: 'Technologies: Rust.' },
    { title: 'Schema generation', url: '/projects/text2schema/', text: 'Database tables.' },
    { title: 'Scoped Memory', url: '/projects/scoped-memory/', text: 'Memory exceptions.' },
    { title: 'Choice as an Attack', url: '/publications/romel2026shift/', text: 'An audit.' },
  ]);
  const first = retrieve('Why did Tanzim build ctxhelm?');
  assert.deepEqual(
    first.map((doc) => doc.url),
    [ctxhelm, ctxhelm],
  );
  const followUp = retrieve('What language was it written in?', first[0].url);
  assert.ok(followUp.some((doc) => doc.text.includes('Rust')));
  assert.ok(followUp.every((doc) => doc.url === ctxhelm));
  for (const [name, url] of [
    ['Text2Schema', '/projects/text2schema/'],
    ['Scoped Memory', '/projects/scoped-memory/'],
    ['SHIFT', '/publications/romel2026shift/'],
  ]) {
    assert.deepEqual(
      retrieve(`Tell me more about ${name}.`, ctxhelm).map((doc) => doc.url),
      [url],
    );
  }
});

test('Aleph declines unsupported questions and rejects invalid citations and gateway errors', async () => {
  const ask = (response) =>
    askAleph({
      question: 'What is the weather?',
      passages: documents,
      key,
      request: async () => response,
    });
  assert.deepEqual(await ask(completion({ answer: '', source: 0 })), { answer: null });
  for (const source of ['1', 1.5, 3, null]) {
    await assert.rejects(ask(completion({ answer: 'Unsupported', source })), /Invalid answer/);
  }
  await assert.rejects(ask(new globalThis.Response(null, { status: 503 })), /Gateway unavailable/);
});

// Exercise the HTTP handler and headers without opening a socket.
async function post(api, body, from = origin, method = 'POST') {
  const req = Object.assign(Readable.from([body]), {
    method,
    url: '/ask',
    headers: { origin: from, 'content-type': 'application/json' },
    socket: { remoteAddress: '127.0.0.1' },
  });
  const res = new ServerResponse(req);
  let result;
  res.end = (chunk) => {
    result = chunk && JSON.parse(chunk);
  };
  await api.listeners('request')[0](req, res);
  return { status: res.statusCode, headers: res.getHeaders(), result };
}

test('preflight requires the configured origin and rate limits stop upstream calls', async (t) => {
  const ask = t.mock.fn(async () => ({ answer: null }));
  const api = createApi({ documents, key, origin, ask });
  const preflight = await post(api, '', origin, 'OPTIONS');
  assert.equal(preflight.status, 204);
  assert.equal(preflight.headers['access-control-allow-origin'], origin);
  assert.equal(preflight.headers['access-control-allow-methods'], 'POST');
  assert.equal(preflight.headers['access-control-allow-headers'], 'Content-Type');
  const other = await post(api, '', 'https://other.example', 'OPTIONS');
  assert.equal(other.status, 403);
  assert.equal(other.headers['access-control-allow-origin'], undefined);
  t.mock.timers.enable({ apis: ['Date'], now: 1000 });
  const body = JSON.stringify({ question: 'What does the parser do?' });
  for (let i = 0; i < 4; i++) assert.equal((await post(api, body)).status, 200);
  const limited = await post(api, body);
  assert.equal(limited.status, 429);
  assert.equal(limited.headers['retry-after'], '59');
  assert.equal(ask.mock.callCount(), 4);
});

test('API rejects foreign origins and invalid request bodies before calling Aleph', async (t) => {
  const ask = t.mock.fn();
  const api = createApi({ documents, key, origin, ask });
  const foreign = await post(api, '{"question":"Parser?"}', 'https://other.example');
  assert.equal(foreign.status, 403);
  assert.equal(foreign.headers['access-control-allow-origin'], undefined);
  for (const body of [
    '{',
    '{"question":"  "}',
    JSON.stringify({ question: 'a'.repeat(241) }),
    '{"question":"Parser?","previous":"/unknown/"}',
  ]) {
    assert.equal((await post(api, body)).status, 400);
  }
  assert.equal((await post(api, 'a'.repeat(2049))).status, 413);
  assert.equal(ask.mock.callCount(), 0);
});

test('API cites the retrieved server document, ignoring model-supplied links', async (t) => {
  const request = t.mock.fn(async () =>
    completion({ answer: ' Rust. ', source: 1, url: 'https://other.example' }),
  );
  const api = createApi({ documents, key, origin, ask: (args) => askAleph({ ...args, request }) });
  const { status, headers, result } = await post(
    api,
    JSON.stringify({
      question: '  Which language?  ',
      previous: documents[1].url,
    }),
  );
  assert.equal(status, 200);
  assert.equal(headers['access-control-allow-origin'], origin);
  assert.deepEqual(result, {
    answer: 'Rust.',
    source: { title: 'Parser', url: '/projects/parser/' },
  });
  const [, options] = request.mock.calls[0].arguments;
  const { question, evidence } = JSON.parse(JSON.parse(options.body).messages[1].content);
  assert.equal(question, 'Which language?');
  assert.equal(evidence.length, 1);
  assert.deepEqual(evidence[0], {
    id: 1,
    title: 'Parser',
    text: documents[1].text,
    previousTopic: true,
  });
});

test('IP minute and day limits plus the global daily budget roll over at UTC boundaries', () => {
  const limit = createLimits(':memory:', key);
  const day = 86_400_000;
  let now = 0;
  for (let visitor = 1; visitor <= 5; visitor++) {
    const ip = `192.0.2.${visitor}`;
    for (let minute = 0; minute < 5; minute++) {
      for (let i = 0; i < 4; i++) assert.equal(limit(ip, now), 0);
      assert.equal(limit(ip, now + 1000), 59);
      now += 60_000;
    }
    assert.equal(limit(ip, now), (day - now) / 1000);
  }
  assert.equal(limit('192.0.2.6', day - 1), 1);
  assert.equal(limit('192.0.2.1', day), 0);
  assert.equal(limit('192.0.2.6', day), 0);
});

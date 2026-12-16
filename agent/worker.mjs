import { DurableObject } from 'cloudflare:workers';

import context from '../dist/portfolio-context.json';
import { createHandler, makeBudget, visitor } from './handler.mjs';

// The shared budget coordinates reservations only. The Worker makes model calls
// outside the object, so a slow response never holds up the next reservation.
export class QuestionBudget extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    this.reserve = makeBudget(
      (sql, ...args) => ctx.storage.sql.exec(sql, ...args).toArray(),
      (fn) => ctx.storage.transactionSync(fn),
    );
  }

  take(id) {
    return this.reserve(id, Date.now());
  }
}

const handle = createHandler(context.documents);
export default {
  fetch(request, env, ctx) {
    const key = env.ALEPH_API_KEY;
    return handle(
      {
        method: request.method,
        path: new URL(request.url).pathname,
        headers: request.headers,
        body: request.body,
        ip: request.headers.get('CF-Connecting-IP'),
        signal: request.signal,
      },
      {
        origin: env.PORTFOLIO_ORIGIN,
        key,
        limit: (ip) =>
          ctx.exports.QuestionBudget.getByName('portfolio').take(visitor(ip, key, Date.now())),
      },
    );
  },
};

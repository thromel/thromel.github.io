// @vitest-environment node
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { updateContributions } from '../../scripts/update-contributions';

const request = vi.fn<typeof fetch>();
const author = 'sample-dev';
const existing = '[{"repo":"old/project","number":1},{"repo":"old/project","number":2}]';
let directory: string;
let file: string;

function pull(number: number, repo = 'team/project', day = '01') {
  return {
    user: { login: author },
    html_url: `https://github.com/${repo}/pull/${number}`,
    number,
    title: 'Keep <T> in signatures',
    body: 'This field must never be exported.',
    pull_request: { merged_at: `2026-03-${day}T00:00:00Z` },
  };
}

function page(items: unknown[], total = items.length) {
  return { total_count: total, incomplete_results: false, items };
}

describe('public contribution refresh', () => {
  beforeEach(() => {
    directory = mkdtempSync(join(tmpdir(), 'contributions-'));
    file = join(directory, 'snapshot.json');
    writeFileSync(file, existing);
    vi.stubGlobal('fetch', request.mockReset());
  });
  afterEach(() => {
    vi.unstubAllGlobals();
    rmSync(directory, { recursive: true });
  });

  it('paginates public results anonymously, sorts them and saves only the display fields', async () => {
    const first = Array.from({ length: 100 }, (_, i) => pull(100 - i));
    request
      .mockResolvedValueOnce(Response.json(page(first, 101)))
      .mockResolvedValueOnce(Response.json(page([pull(12, 'other/tool', '02')], 101)));

    expect(await updateContributions(author, file)).toBe(101);
    expect(request).toHaveBeenCalledTimes(2);
    const [url, init] = request.mock.calls[1];
    const query = new URL(String(url)).searchParams;
    expect(query.get('q')).toBe('author:sample-dev is:pr is:merged is:public -user:sample-dev');
    expect(query.get('page')).toBe('2');
    expect(init?.headers).toBeUndefined();
    const rows = JSON.parse(readFileSync(file, 'utf8'));
    expect(rows[0]).toEqual({
      repo: 'other/tool',
      number: 12,
      title: 'Keep <T> in signatures',
      mergedAt: '2026-03-02T00:00:00Z',
    });
    expect(rows[1].number).toBe(1);
    expect(rows[100].number).toBe(100);
  });

  it.each([
    ['empty search', page([])],
    ['shrinking archive', page([pull(1)])],
    ['incomplete search', { ...page([pull(1), pull(2)]), incomplete_results: true }],
    ['truncated page', page([pull(1), pull(2)], 3)],
    ['duplicate pull', page([pull(1), pull(1)])],
    ['personal repository', page([pull(1), pull(2, 'Sample-Dev/own')])],
    ['unmerged pull', page([pull(1), { ...pull(2), pull_request: { merged_at: null } }])],
    ['different author', page([pull(1), { ...pull(2), user: { login: 'other' } }])],
  ])('leaves the snapshot untouched for %s', async (_, result) => {
    request.mockResolvedValueOnce(Response.json(result));
    await expect(updateContributions(author, file)).rejects.toThrow();
    expect(readFileSync(file, 'utf8')).toBe(existing);
  });

  it('keeps the original snapshot if a later page fails', async () => {
    const first = Array.from({ length: 100 }, (_, i) => pull(i + 1));
    request
      .mockResolvedValueOnce(Response.json(page(first, 101)))
      .mockResolvedValueOnce(new Response(null, { status: 403 }));
    await expect(updateContributions(author, file)).rejects.toThrow('403');
    expect(readFileSync(file, 'utf8')).toBe(existing);
  });
});

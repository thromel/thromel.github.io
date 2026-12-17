/**
 * Usage with Node 24: node --strip-types scripts/update-contributions.ts <github-login>
 * No credentials are sent to search, even on machines with private repository access.
 */
import { existsSync, readFileSync, renameSync, writeFileSync } from 'node:fs';

interface SearchItem {
  html_url: string;
  user: { login: string };
  number: number;
  title: string;
  pull_request?: { merged_at: string | null };
}

function contribution(item: SearchItem, author: string) {
  const match = /^https:\/\/github\.com\/([\w-]+)\/([\w.-]+)\/pull\/(\d+)$/.exec(item.html_url);
  const mergedAt = item.pull_request?.merged_at;
  if (
    !match ||
    match[1].toLowerCase() === author ||
    /^\.{1,2}$/.test(match[2]) ||
    item.user?.login?.toLowerCase() !== author ||
    !Number.isSafeInteger(item.number) ||
    item.number <= 0 ||
    String(item.number) !== match[3] ||
    typeof item.title !== 'string' ||
    !item.title.trim() ||
    !mergedAt ||
    !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}Z$/.test(mergedAt) ||
    !Number.isFinite(Date.parse(mergedAt))
  ) {
    throw new Error('Unexpected GitHub pull request. Aborting the refresh.');
  }
  return { repo: `${match[1]}/${match[2]}`, number: item.number, title: item.title, mergedAt };
}

export async function updateContributions(login: string, file = 'src/data/contributions.json') {
  if (!login || !/^[a-z\d][a-z\d-]{0,38}$/i.test(login)) {
    throw new Error('Expected a GitHub username as the first argument.');
  }
  const author = login.toLowerCase();
  const entries = [];
  let total: number | undefined;

  for (let page = 1; ; page++) {
    const params = new URLSearchParams({
      q: `author:${author} is:pr is:merged is:public -user:${author}`,
      sort: 'created',
      order: 'desc',
      per_page: '100',
      page: String(page),
    });
    const response = await fetch(`https://api.github.com/search/issues?${params}`, {
      signal: AbortSignal.timeout(30_000),
    });
    if (!response.ok) throw new Error(`GitHub search failed with HTTP ${response.status}.`);
    const result: { total_count: number; incomplete_results: boolean; items: SearchItem[] } =
      await response.json();
    total ??= result.total_count;
    // Search exposes at most 1,000 matches. Never save a truncated or changing result set.
    if (
      result.incomplete_results !== false ||
      !Number.isSafeInteger(total) ||
      total <= 0 ||
      total > 1000 ||
      result.total_count !== total ||
      !Array.isArray(result.items) ||
      result.items.length !== Math.min(100, total - entries.length)
    ) {
      throw new Error('GitHub returned an empty, incomplete or inconsistent search result.');
    }
    for (const item of result.items) entries.push(contribution(item, author));
    if (entries.length === total) break;
  }

  const keys = new Set(entries.map((pr) => `${pr.repo.toLowerCase()}#${pr.number}`));
  if (keys.size !== total) throw new Error('Duplicate results in GitHub search.');
  entries.sort(
    (a, b) =>
      b.mergedAt.localeCompare(a.mergedAt) ||
      a.repo.localeCompare(b.repo, 'en') ||
      a.number - b.number,
  );

  const previous = existsSync(file) ? readFileSync(file, 'utf8') : '';
  if (previous && JSON.parse(previous).length > entries.length) {
    throw new Error('Fewer public pull requests than before. Check for removed repositories.');
  }
  const next = JSON.stringify(entries, null, 2) + '\n';
  if (next !== previous) {
    const temp = `${file}.${process.pid}.tmp`;
    writeFileSync(temp, next);
    renameSync(temp, file);
  }
  return entries.length;
}

if (import.meta.main) {
  const count = await updateContributions(process.argv[2]);
  console.log(`Found ${count} public merged pull requests.`);
}

import { site } from '@config/site';
import { withBase } from '@utils/base';
import { getAuthors, getBoolField, getTitle, parseBibtex } from '@utils/bibtex';
import { formatDateRange, type RenderCV } from '@utils/cv';
import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import yaml from 'js-yaml';

import cvRaw from '../data/cv.yml?raw';
import bibRaw from '../data/papers.bib?raw';

export const prerender = true;

function prose(value: string) {
  return value
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/<[^>]+>/g, '')
    .replace(/&(?:amp|#x26);/g, '&')
    .replace(/&#x27;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/\s+/g, ' ')
    .trim();
}

export const GET: APIRoute = async () => {
  const { artwork } = site;
  const { weave } = artwork;
  const { terminal } = weave;
  const documents: { title: string; url: string; text: string }[] = [];
  if (
    !artwork.enabled ||
    !artwork.scenes ||
    !weave.enabled ||
    !terminal.enabled ||
    !terminal.ai.enabled
  ) {
    return Response.json({ documents });
  }

  // Keep adjacent facts together, splitting long abstracts at sentence boundaries.
  const sentences = new Intl.Segmenter('en', { granularity: 'sentence' });
  function add(title: string, href: string, passages: (string | undefined)[]) {
    const url = withBase(href.startsWith('#') ? `/${href}` : href);
    let text = '';
    for (const passage of passages) {
      if (!passage) continue;
      const paragraph = prose(passage);
      if (!paragraph || /https?:\/\//.test(paragraph)) continue;
      const parts =
        paragraph.length > 480
          ? Array.from(sentences.segment(paragraph), (s) => s.segment.trim())
          : [paragraph];
      for (const part of parts) {
        if (text && text.length + part.length > 480) {
          documents.push({ title, url, text });
          text = '';
        }
        if (text) text += /[.!?]$/.test(text) ? ' ' : '. ';
        text += part;
      }
    }
    if (text) documents.push({ title, url, text });
  }

  for (const topic of terminal.topics) {
    if ('arcade' in topic && !weave.arcade.enabled) continue;
    add(topic.link, topic.href, [topic.answer]);
  }
  for (const stop of weave.stops) add(stop.title, stop.href, [`${stop.date} — ${stop.detail}`]);

  if (site.cv.format === 'rendercv') {
    const { sections } = (yaml.load(cvRaw) as RenderCV).cv;
    for (const section of ['education', 'experience'] as const) {
      for (const entry of sections[section] ?? []) {
        const title = [entry.institution ?? entry.company, entry.area ?? entry.position]
          .filter(Boolean)
          .join(' · ');
        add(title, `/cv/#${section}`, [
          formatDateRange(entry.start_date, entry.end_date),
          ...(entry.highlights ?? []),
        ]);
      }
    }
  }

  for (const paper of parseBibtex(bibRaw)) {
    if (
      !getBoolField(paper, 'selected') ||
      getBoolField(paper, 'draft') ||
      getBoolField(paper, 'hidden')
    ) {
      continue;
    }
    const { year, note, tldr, abstract } = paper.fields;
    add(getTitle(paper), `/publications/${paper.key}/`, [
      getAuthors(paper),
      year,
      note,
      tldr,
      abstract,
    ]);
  }

  // Read the published summary and opening prose, excluding code blocks and link lists.
  const projects = await getCollection(
    'projects',
    ({ data }) =>
      !data.redirect && !('draft' in data && data.draft) && !('hidden' in data && data.hidden),
  );
  for (const project of projects.sort((a, b) => a.data.importance - b.data.importance)) {
    const html = project.rendered?.html ?? '';
    const facts =
      html.match(
        /<li><strong>(?:Type|Status|Problem|Role|Approach|Constraints|Outcome(?: so far)?|Technologies|Evidence|Activity|Methods):<\/strong>.*?<\/li>/g,
      ) ?? [];
    const paragraphs = (html.match(/^<p>[A-Za-z0-9].*?<\/p>/gm) ?? [])
      .filter((p) => !p.includes('<code') && !p.endsWith(':</p>'))
      .map((p) => prose(p.replace(/([.!?]) <a [^>]*>[^<]*<\/a><\/p>$/, '$1')))
      .filter((p) => p.length >= 100 && !/\.mdx?\b/.test(p))
      .slice(0, 3);
    add(project.data.title, `/projects/${project.id}/`, [
      project.data.description,
      ...facts,
      ...paragraphs,
    ]);
  }

  return Response.json({ documents });
};

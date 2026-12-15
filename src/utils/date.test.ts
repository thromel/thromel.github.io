import { describe, expect, it } from 'vitest';

import { formatDate, isoDate, shortDate } from './date';

describe('formatDate', () => {
  it('formats a Date object to "Month Day, Year"', () => {
    const d = new Date('2024-01-15T12:00:00.000Z');
    expect(formatDate(d)).toMatch(/January 15, 2024/);
  });

  it('keeps a date-only frontmatter value on its UTC calendar day', () => {
    expect(formatDate('2024-06-01')).toBe('June 1, 2024');
  });

  it('accepts a timestamp number', () => {
    const ts = new Date('2024-01-01T00:00:00.000Z').getTime();
    expect(formatDate(ts)).toBe('January 1, 2024');
  });

  it('uses UTC with custom display options unless a time zone is specified', () => {
    const opts = { year: 'numeric', month: 'short', day: 'numeric' } as const;
    expect(formatDate('2024-03-01', opts)).toBe('Mar 1, 2024');
    expect(formatDate('2024-03-01', { ...opts, timeZone: 'America/Edmonton' })).toBe(
      'Feb 29, 2024',
    );
  });

  it('uses en-US locale', () => {
    // en-US should produce "Month Day, Year" not "Day Month Year"
    const result = formatDate(new Date('2024-06-15T12:00:00.000Z'));
    expect(result).toMatch(/June/);
  });
});

describe('isoDate', () => {
  it('returns an ISO 8601 string from a Date', () => {
    const d = new Date('2024-06-01T00:00:00.000Z');
    expect(isoDate(d)).toBe('2024-06-01T00:00:00.000Z');
  });

  it('accepts an ISO date string', () => {
    const result = isoDate('2024-06-01');
    expect(result).toMatch(/^2024-06-01T/);
  });

  it('accepts a timestamp number', () => {
    const ts = new Date('2024-01-01T00:00:00.000Z').getTime();
    expect(isoDate(ts)).toMatch(/^2024-01-01T/);
  });
});

describe('shortDate', () => {
  it('returns "Mon YYYY" format', () => {
    const d = new Date('2024-03-15T12:00:00.000Z');
    expect(shortDate(d)).toMatch(/Mar 2024/);
  });

  it('accepts a date string', () => {
    expect(shortDate('2024-11-01')).toMatch(/Nov 2024/);
  });
});

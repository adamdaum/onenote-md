import { describe, expect, it } from 'vitest';
import { datedSlug, slugify } from '../src/convert/slug.js';

describe('slugify', () => {
  it('creates stable URL/file safe slugs', () => {
    expect(slugify('OneNote → Markdown & AI Agents!')).toBe('onenote-markdown-and-ai-agents');
  });

  it('falls back for empty values', () => {
    expect(slugify('!@#$')).toBe('untitled');
  });
});

describe('datedSlug', () => {
  it('prefixes ISO dates when available', () => {
    expect(datedSlug('Project Idea', '2026-04-24T18:00:00Z')).toBe('2026-04-24-project-idea');
  });
});

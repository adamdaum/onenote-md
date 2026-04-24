import { createHash } from 'node:crypto';
import yaml from 'js-yaml';
import type { OneNotePageMetadata } from './types.js';
import { slugify } from './slug.js';

export function contentHash(content: string): string {
  return `sha256:${createHash('sha256').update(content).digest('hex')}`;
}

export function buildFrontmatter(metadata: OneNotePageMetadata, body: string, preset: 'generic' | 'gbrain' = 'generic'): Record<string, unknown> {
  const notebookSlug = metadata.notebook ? slugify(metadata.notebook) : undefined;
  const sectionSlug = metadata.section ? slugify(metadata.section) : undefined;
  const pageSlug = slugify(metadata.title);
  const slug = preset === 'gbrain'
    ? ['sources', 'onenote', notebookSlug, sectionSlug, pageSlug].filter(Boolean).join('/')
    : ['onenote', notebookSlug, sectionSlug, pageSlug].filter(Boolean).join('/');

  return removeUndefined({
    type: preset === 'gbrain' ? 'source_note' : 'note',
    source: 'onenote',
    notebook: metadata.notebook,
    section: metadata.section,
    section_path: metadata.sectionPath ?? [metadata.notebook, metadata.section].filter(Boolean).join('/'),
    title: metadata.title,
    slug,
    created: metadata.created,
    modified: metadata.modified,
    onenote_page_id: metadata.oneNotePageId,
    onenote_self_url: metadata.oneNoteSelfUrl,
    onenote_web_url: metadata.oneNoteWebUrl,
    source_html_path: metadata.sourceHtmlPath,
    content_hash: contentHash(body),
    tags: ['onenote', 'imported'],
  });
}

export function renderMarkdownWithFrontmatter(frontmatter: Record<string, unknown>, body: string): string {
  return `---\n${yaml.dump(frontmatter, { lineWidth: 120, noRefs: true }).trim()}\n---\n\n${body.trim()}\n`;
}

function removeUndefined(input: Record<string, unknown>): Record<string, unknown> {
  return Object.fromEntries(Object.entries(input).filter(([, value]) => value !== undefined && value !== ''));
}

import { readFile } from 'node:fs/promises';
import { describe, expect, it } from 'vitest';
import { convertOneNoteHtmlToMarkdown } from '../src/convert/htmlToMarkdown.js';

const metadata = {
  title: 'Project Idea',
  notebook: 'Personal Notes',
  section: 'AI Ideas',
  created: '2026-04-01T12:00:00Z',
  modified: '2026-04-24T18:00:00Z',
  oneNotePageId: 'page-123',
};

describe('convertOneNoteHtmlToMarkdown', () => {
  it('converts OneNote-ish HTML to Markdown with frontmatter', async () => {
    const html = await readFile('fixtures/sample-page.html', 'utf8');
    const result = convertOneNoteHtmlToMarkdown(html, { metadata, preset: 'gbrain' });

    expect(result.markdown).toContain('source: onenote');
    expect(result.markdown).toContain('type: source_note');
    expect(result.markdown).toContain('notebook: Personal Notes');
    expect(result.markdown).toContain('section: AI Ideas');
    expect(result.markdown).toContain('slug: sources/onenote/personal-notes/ai-ideas/project-idea');
    expect(result.body).toContain('# Project Idea');
    expect(result.body).toContain('**sample**');
    expect(result.body).toContain('[link](https://example.com)');
    expect(result.body).toContain('[x] Research Graph API');
    expect(result.body).toContain('[ ] Build converter');
    expect(result.body).toContain('| Name | Status |');
    expect(result.body).toContain('![Diagram](name:image.png)');
  });
});

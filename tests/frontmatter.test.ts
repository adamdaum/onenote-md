import { describe, expect, it } from 'vitest';
import { buildFrontmatter } from '../src/convert/frontmatter.js';

describe('buildFrontmatter', () => {
  it('builds gbrain source slugs', () => {
    const frontmatter = buildFrontmatter({ title: 'My Page', notebook: 'Work Notes', section: 'Ideas' }, '# My Page', 'gbrain');
    expect(frontmatter.type).toBe('source_note');
    expect(frontmatter.slug).toBe('sources/onenote/work-notes/ideas/my-page');
    expect(frontmatter.tags).toEqual(['onenote', 'imported']);
  });
});

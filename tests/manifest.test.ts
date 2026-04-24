import { describe, expect, it } from 'vitest';
import { upsertManifestEntry, type ExportManifest } from '../src/output/manifest.js';

describe('upsertManifestEntry', () => {
  it('replaces entries for the same page and sorts by output path', () => {
    const manifest: ExportManifest = {
      generatedAt: '2026-01-01T00:00:00Z',
      entries: [
        {
          pageId: 'page-1',
          title: 'Old',
          notebookId: 'nb',
          notebook: 'Notebook',
          sectionId: 'sec',
          section: 'Section',
          outputPath: 'z.md',
          exportedAt: '2026-01-01T00:00:00Z',
        },
      ],
    };

    const updated = upsertManifestEntry(manifest, {
      pageId: 'page-1',
      title: 'New',
      notebookId: 'nb',
      notebook: 'Notebook',
      sectionId: 'sec',
      section: 'Section',
      outputPath: 'a.md',
      exportedAt: '2026-01-02T00:00:00Z',
    });

    expect(updated.entries).toHaveLength(1);
    expect(updated.entries[0].title).toBe('New');
    expect(updated.entries[0].outputPath).toBe('a.md');
  });
});

import { describe, expect, it } from 'vitest';
import { findManifestEntry, isManifestEntryCurrent, upsertManifestEntry, type ExportManifest } from '../src/output/manifest.js';

describe('manifest helpers', () => {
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

  it('finds current entries by page ID and modified timestamp', () => {
    const manifest: ExportManifest = {
      generatedAt: '2026-01-01T00:00:00Z',
      entries: [
        {
          pageId: 'page-1',
          title: 'Page',
          notebookId: 'nb',
          notebook: 'Notebook',
          sectionId: 'sec',
          section: 'Section',
          outputPath: 'page.md',
          modified: '2026-01-01T00:00:00Z',
          exportedAt: '2026-01-01T00:00:00Z',
        },
      ],
    };

    const entry = findManifestEntry(manifest, 'page-1');
    expect(isManifestEntryCurrent(entry, '2026-01-01T00:00:00Z')).toBe(true);
    expect(isManifestEntryCurrent(entry, '2026-01-02T00:00:00Z')).toBe(false);
    expect(isManifestEntryCurrent(undefined, '2026-01-01T00:00:00Z')).toBe(false);
  });
});

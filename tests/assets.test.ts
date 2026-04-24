import { describe, expect, it } from 'vitest';
import { assetRelativePath, extractOneNoteAssetReferences, rewriteAssetSources } from '../src/convert/assets.js';

describe('extractOneNoteAssetReferences', () => {
  it('extracts Graph-backed image resources', () => {
    const html = '<p><img src="https://graph.microsoft.com/v1.0/me/onenote/resources/abc123/$value" alt="diagram" /></p>';
    const assets = extractOneNoteAssetReferences(html, 'Architecture Diagram');

    expect(assets).toHaveLength(1);
    expect(assets[0].originalSrc).toBe('https://graph.microsoft.com/v1.0/me/onenote/resources/abc123/$value');
    expect(assets[0].resourceUrl).toBe('https://graph.microsoft.com/v1.0/me/onenote/resources/abc123/$value');
    expect(assets[0].filename).toMatch(/^architecture-diagram-image-1-[a-f0-9]{8}\.bin$/);
  });

  it('leaves name: image references as non-downloadable placeholders', () => {
    const html = '<img src="name:image.png" />';
    const assets = extractOneNoteAssetReferences(html, 'Page');

    expect(assets).toHaveLength(1);
    expect(assets[0].resourceUrl).toBeUndefined();
  });
});

describe('rewriteAssetSources', () => {
  it('rewrites matching sources only', () => {
    expect(rewriteAssetSources('![x](https://example.com/a.png)', [
      { from: 'https://example.com/a.png', to: './assets/a.png' },
    ])).toBe('![x](./assets/a.png)');
  });
});

describe('assetRelativePath', () => {
  it('returns a markdown-friendly relative path', () => {
    expect(assetRelativePath('/tmp/out/page.md', '/tmp/out/assets/image.png')).toBe('./assets/image.png');
  });
});

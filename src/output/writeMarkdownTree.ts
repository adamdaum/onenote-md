import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import type { OneNotePageMetadata } from '../convert/types.js';
import { datedSlug, slugify } from '../convert/slug.js';

export interface WriteMarkdownOptions {
  outDir: string;
  metadata: OneNotePageMetadata;
  markdown: string;
  preset?: 'generic' | 'gbrain';
}

export async function writeMarkdownPage(options: WriteMarkdownOptions): Promise<string> {
  const notebook = slugify(options.metadata.notebook ?? 'default-notebook');
  const section = slugify(options.metadata.section ?? 'default-section');
  const filename = `${datedSlug(options.metadata.title, options.metadata.modified ?? options.metadata.created)}.md`;
  const parts = options.preset === 'gbrain'
    ? [options.outDir, 'sources', 'onenote', notebook, section]
    : [options.outDir, 'notebooks', notebook, section];
  const dir = path.join(...parts);
  const filePath = path.join(dir, filename);

  await mkdir(dir, { recursive: true });
  await writeFile(filePath, options.markdown, 'utf8');
  return filePath;
}

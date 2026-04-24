import path from 'node:path';
import { Command } from 'commander';
import { getAuthConfig } from '../auth/config.js';
import { convertOneNoteHtmlToMarkdown } from '../convert/htmlToMarkdown.js';
import type { OneNotePageMetadata } from '../convert/types.js';
import { GraphClient } from '../graph/client.js';
import { listNotebookSections, listNotebooks, listSectionPages } from '../graph/onenote.js';
import { getPageHtml } from '../graph/pageContent.js';
import { readManifest, upsertManifestEntry, writeManifest } from '../output/manifest.js';
import { writeMarkdownPage } from '../output/writeMarkdownTree.js';

interface ExportOptions {
  out?: string;
  notebook?: string;
  notebookId?: string;
  sectionId?: string;
  preset?: 'generic' | 'gbrain';
  limit?: string;
  dryRun?: boolean;
}

export function makeExportCommand(): Command {
  return new Command('export')
    .description('Export OneNote pages to Markdown via Microsoft Graph.')
    .requiredOption('--out <dir>', 'Output directory')
    .option('--notebook <name>', 'Notebook display name to export')
    .option('--notebook-id <id>', 'Notebook ID to export')
    .option('--section-id <id>', 'Single section ID to export')
    .option('--preset <preset>', 'Output preset: generic or gbrain', 'generic')
    .option('--limit <count>', 'Maximum pages to export; useful for smoke tests')
    .option('--dry-run', 'List what would be exported without fetching page HTML or writing files')
    .action(async (options: ExportOptions) => {
      const outDir = options.out;
      if (!outDir) throw new Error('Missing --out <dir>.');
      const preset = options.preset === 'gbrain' ? 'gbrain' : 'generic';
      const limit = options.limit ? Number.parseInt(options.limit, 10) : undefined;
      if (limit !== undefined && (!Number.isFinite(limit) || limit <= 0)) throw new Error('--limit must be a positive integer.');

      const config = getAuthConfig();
      const graph = new GraphClient(config);
      const manifest = await readManifest(outDir);
      let exportedManifest = manifest;
      let exported = 0;
      let considered = 0;

      const notebooks = await selectNotebooks(graph, options);
      for (const notebook of notebooks) {
        const sections = options.sectionId
          ? [{ id: options.sectionId, displayName: options.sectionId }]
          : await listNotebookSections(graph, notebook.id);

        for (const section of sections) {
          const pages = await listSectionPages(graph, section.id);
          for (const page of pages) {
            considered += 1;
            if (limit && exported >= limit) break;

            const metadata: OneNotePageMetadata = {
              title: page.title || 'Untitled',
              notebook: notebook.displayName,
              section: section.displayName,
              sectionPath: `${notebook.displayName}/${section.displayName}`,
              created: page.createdDateTime,
              modified: page.lastModifiedDateTime,
              oneNotePageId: page.id,
              oneNoteSelfUrl: page.self,
              oneNoteWebUrl: page.links?.oneNoteWebUrl?.href,
            };

            if (options.dryRun) {
              console.log(`[dry-run] ${metadata.sectionPath} / ${metadata.title}`);
              exported += 1;
              continue;
            }

            const html = await getPageHtml(config, page.id);
            const converted = convertOneNoteHtmlToMarkdown(html, { metadata, preset });
            const outputPath = await writeMarkdownPage({ outDir, metadata, markdown: converted.markdown, preset });
            exportedManifest = upsertManifestEntry(exportedManifest, {
              pageId: page.id,
              title: metadata.title,
              notebookId: notebook.id,
              notebook: notebook.displayName,
              sectionId: section.id,
              section: section.displayName,
              outputPath: path.relative(outDir, outputPath),
              created: page.createdDateTime,
              modified: page.lastModifiedDateTime,
              contentHash: String(converted.frontmatter.content_hash ?? ''),
              exportedAt: new Date().toISOString(),
            });
            exported += 1;
            console.log(`exported ${outputPath}`);
          }
          if (limit && exported >= limit) break;
        }
        if (limit && exported >= limit) break;
      }

      if (!options.dryRun) await writeManifest(outDir, exportedManifest);
      console.log(`${options.dryRun ? 'Would export' : 'Exported'} ${exported} page(s). Considered ${considered} page(s).`);
    });
}

async function selectNotebooks(graph: GraphClient, options: ExportOptions) {
  const notebooks = await listNotebooks(graph);
  if (options.notebookId) return notebooks.filter((notebook) => notebook.id === options.notebookId);
  if (options.notebook) return notebooks.filter((notebook) => notebook.displayName === options.notebook);
  return notebooks;
}

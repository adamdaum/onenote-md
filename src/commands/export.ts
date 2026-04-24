import path from 'node:path';
import { Command } from 'commander';
import { getAuthConfig } from '../auth/config.js';
import { convertOneNoteHtmlToMarkdown } from '../convert/htmlToMarkdown.js';
import { assetRelativePath, extractOneNoteAssetReferences, rewriteAssetSources, type AssetRewrite } from '../convert/assets.js';
import type { OneNotePageMetadata } from '../convert/types.js';
import { GraphClient } from '../graph/client.js';
import { listNotebookSections, listNotebooks, listSectionPages } from '../graph/onenote.js';
import { getPageHtml } from '../graph/pageContent.js';
import { downloadGraphResource } from '../graph/resources.js';
import { writeAsset } from '../output/assets.js';
import { findManifestEntry, isManifestEntryCurrent, readManifest, upsertManifestEntry, writeManifest } from '../output/manifest.js';
import { writeMarkdownPage } from '../output/writeMarkdownTree.js';

interface ExportOptions {
  out?: string;
  notebook?: string;
  notebookId?: string;
  sectionId?: string;
  preset?: 'generic' | 'gbrain';
  limit?: string;
  dryRun?: boolean;
  includeAssets?: boolean;
  force?: boolean;
}

interface PendingAsset {
  originalSrc: string;
  resourceUrl?: string;
  filename: string;
}

export function makeExportCommand(name = 'export'): Command {
  return new Command(name)
    .description(name === 'sync' ? 'Incrementally sync OneNote pages to Markdown via Microsoft Graph.' : 'Export OneNote pages to Markdown via Microsoft Graph.')
    .requiredOption('--out <dir>', 'Output directory')
    .option('--notebook <name>', 'Notebook display name to export')
    .option('--notebook-id <id>', 'Notebook ID to export')
    .option('--section-id <id>', 'Single section ID to export')
    .option('--preset <preset>', 'Output preset: generic or gbrain', 'generic')
    .option('--limit <count>', 'Maximum pages to export; useful for smoke tests')
    .option('--dry-run', 'List what would be exported without fetching page HTML or writing files')
    .option('--no-assets', 'Do not download OneNote image/resource assets')
    .option('--force', 'Re-export pages even if manifest says they are unchanged')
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
      let selected = 0;
      let assetCount = 0;
      let skippedAssetCount = 0;
      let unchanged = 0;

      const notebooks = await selectNotebooks(graph, options);
      for (const notebook of notebooks) {
        const sections = options.sectionId
          ? [{ id: options.sectionId, displayName: options.sectionId }]
          : await listNotebookSections(graph, notebook.id);

        for (const section of sections) {
          const pages = await listSectionPages(graph, section.id);
          for (const page of pages) {
            considered += 1;
            if (limit && selected >= limit) break;
            selected += 1;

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

            const existingEntry = findManifestEntry(exportedManifest, page.id);
            const current = isManifestEntryCurrent(existingEntry, page.lastModifiedDateTime);

            if (options.dryRun) {
              console.log(`[dry-run] ${current && !options.force ? 'skip unchanged' : 'export'} ${metadata.sectionPath} / ${metadata.title}`);
              exported += current && !options.force ? 0 : 1;
              unchanged += current && !options.force ? 1 : 0;
              continue;
            }

            if (current && !options.force) {
              unchanged += 1;
              console.log(`skipped unchanged ${existingEntry?.outputPath ?? metadata.title}`);
              continue;
            }

            const html = await getPageHtml(config, page.id);
            const pendingAssets = options.includeAssets === false ? [] : extractOneNoteAssetReferences(html, metadata.title);
            const converted = convertOneNoteHtmlToMarkdown(html, { metadata, preset });
            const outputPath = await writeMarkdownPage({ outDir, metadata, markdown: converted.markdown, preset });
            const assetResult = await downloadAssets(config, outputPath, pendingAssets);
            assetCount += assetResult.downloaded;
            skippedAssetCount += assetResult.skipped;
            if (assetResult.rewrites.length > 0) {
              const rewrittenMarkdown = rewriteAssetSources(
                converted.markdown,
                assetResult.rewrites,
              );
              await writeMarkdownPage({ outDir, metadata, markdown: rewrittenMarkdown, preset });
            }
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
          if (limit && selected >= limit) break;
        }
        if (limit && selected >= limit) break;
      }

      if (!options.dryRun) await writeManifest(outDir, exportedManifest);
      const assetSummary = options.dryRun ? '' : ` Downloaded ${assetCount} asset(s); skipped ${skippedAssetCount}.`;
      console.log(`${options.dryRun ? 'Would export' : 'Exported'} ${exported} page(s). Skipped ${unchanged} unchanged. Considered ${considered} page(s).${assetSummary}`);
    });
}

async function selectNotebooks(graph: GraphClient, options: ExportOptions) {
  const notebooks = await listNotebooks(graph);
  if (options.notebookId) return notebooks.filter((notebook) => notebook.id === options.notebookId);
  if (options.notebook) return notebooks.filter((notebook) => notebook.displayName === options.notebook);
  return notebooks;
}


async function downloadAssets(
  config: ReturnType<typeof getAuthConfig>,
  markdownPath: string,
  pendingAssets: PendingAsset[],
): Promise<{ downloaded: number; skipped: number; rewrites: AssetRewrite[] }> {
  let downloaded = 0;
  let skipped = 0;
  const rewrites: AssetRewrite[] = [];

  for (const asset of pendingAssets) {
    if (!asset.resourceUrl) {
      skipped += 1;
      continue;
    }

    try {
      const resource = await downloadGraphResource(config, asset.resourceUrl);
      const assetPath = await writeAsset(markdownPath, asset.filename, resource.bytes);
      const relative = assetRelativePath(markdownPath, assetPath);
      rewrites.push({ from: asset.originalSrc, to: relative });
      downloaded += 1;
    } catch (error: unknown) {
      skipped += 1;
      console.warn(`warning: failed to download asset ${asset.originalSrc}: ${error instanceof Error ? error.message : String(error)}`);
    }
  }

  return { downloaded, skipped, rewrites };
}

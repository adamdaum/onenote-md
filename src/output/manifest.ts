import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';

export interface ExportManifestEntry {
  pageId: string;
  title: string;
  notebookId: string;
  notebook: string;
  sectionId: string;
  section: string;
  outputPath: string;
  created?: string;
  modified?: string;
  contentHash?: string;
  exportedAt: string;
}

export interface ExportManifest {
  generatedAt: string;
  entries: ExportManifestEntry[];
}

export async function readManifest(outDir: string): Promise<ExportManifest> {
  const manifestPath = path.join(outDir, 'manifest.json');
  try {
    return JSON.parse(await readFile(manifestPath, 'utf8')) as ExportManifest;
  } catch (error: unknown) {
    if ((error as NodeJS.ErrnoException).code === 'ENOENT') return { generatedAt: new Date(0).toISOString(), entries: [] };
    throw error;
  }
}

export async function writeManifest(outDir: string, manifest: ExportManifest): Promise<void> {
  await mkdir(outDir, { recursive: true });
  await writeFile(path.join(outDir, 'manifest.json'), `${JSON.stringify(manifest, null, 2)}\n`, 'utf8');
}

export function findManifestEntry(manifest: ExportManifest, pageId: string): ExportManifestEntry | undefined {
  return manifest.entries.find((entry) => entry.pageId === pageId);
}

export function isManifestEntryCurrent(entry: ExportManifestEntry | undefined, modified?: string): boolean {
  if (!entry) return false;
  return (entry.modified ?? '') === (modified ?? '');
}

export function upsertManifestEntry(manifest: ExportManifest, entry: ExportManifestEntry): ExportManifest {
  const entries = manifest.entries.filter((existing) => existing.pageId !== entry.pageId);
  entries.push(entry);
  entries.sort((a, b) => a.outputPath.localeCompare(b.outputPath));
  return { generatedAt: new Date().toISOString(), entries };
}

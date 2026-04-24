import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';

export async function writeAsset(markdownPath: string, filename: string, bytes: Buffer): Promise<string> {
  const assetsDir = path.join(path.dirname(markdownPath), 'assets');
  const assetPath = path.join(assetsDir, filename);
  await mkdir(assetsDir, { recursive: true });
  await writeFile(assetPath, bytes);
  return assetPath;
}

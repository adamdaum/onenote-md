import { createHash } from 'node:crypto';
import path from 'node:path';
import { slugify } from './slug.js';

export interface HtmlAssetReference {
  originalSrc: string;
  resourceUrl?: string;
  filename: string;
  kind: 'image' | 'attachment';
}

export interface AssetRewrite {
  from: string;
  to: string;
}

export function extractOneNoteAssetReferences(html: string, pageTitle: string): HtmlAssetReference[] {
  const references: HtmlAssetReference[] = [];
  const seen = new Set<string>();
  const imgTagPattern = /<img\b[^>]*>/gi;
  const objectTagPattern = /<object\b[^>]*>/gi;

  for (const tag of html.match(imgTagPattern) ?? []) {
    const src = getAttribute(tag, 'src');
    if (!src || seen.has(src)) continue;
    seen.add(src);
    references.push({
      originalSrc: src,
      resourceUrl: graphResourceUrlFromSource(src),
      filename: buildAssetFilename(pageTitle, references.length + 1, src, 'image'),
      kind: 'image',
    });
  }

  for (const tag of html.match(objectTagPattern) ?? []) {
    const data = getAttribute(tag, 'data') ?? getAttribute(tag, 'src');
    if (!data || seen.has(data)) continue;
    seen.add(data);
    references.push({
      originalSrc: data,
      resourceUrl: graphResourceUrlFromSource(data),
      filename: buildAssetFilename(pageTitle, references.length + 1, data, 'attachment'),
      kind: 'attachment',
    });
  }

  return references;
}

export function rewriteAssetSources(html: string, rewrites: AssetRewrite[]): string {
  return rewrites.reduce((rewritten, rewrite) => rewritten.split(rewrite.from).join(rewrite.to), html);
}

export function assetRelativePath(markdownPath: string, assetPath: string): string {
  const relative = path.relative(path.dirname(markdownPath), assetPath).replaceAll(path.sep, '/');
  return relative.startsWith('.') ? relative : `./${relative}`;
}

function getAttribute(tag: string, name: string): string | undefined {
  const pattern = new RegExp(`${name}=(?:"([^"]*)"|'([^']*)'|([^\\s>]+))`, 'i');
  const match = tag.match(pattern);
  return match?.[1] ?? match?.[2] ?? match?.[3];
}

function graphResourceUrlFromSource(src: string): string | undefined {
  if (/^https:\/\/graph\.microsoft\.com\//i.test(src)) return src;

  const resourceMatch = src.match(/\/onenote\/resources\/([^/?#]+)/i);
  if (resourceMatch?.[1]) {
    return `https://graph.microsoft.com/v1.0/me/onenote/resources/${encodeURIComponent(decodeURIComponent(resourceMatch[1]))}/$value`;
  }

  const nameMatch = src.match(/^name:([^?#]+)/i);
  if (nameMatch?.[1]) {
    return undefined;
  }

  return undefined;
}

function buildAssetFilename(pageTitle: string, index: number, src: string, kind: 'image' | 'attachment'): string {
  const page = slugify(pageTitle);
  const extension = extensionFromSource(src, kind);
  const fingerprint = createHash('sha1').update(src).digest('hex').slice(0, 8);
  return `${page}-${kind}-${index}-${fingerprint}${extension}`;
}

function extensionFromSource(src: string, kind: 'image' | 'attachment'): string {
  const clean = decodeURIComponent(src.split(/[?#]/)[0]);
  const ext = path.extname(clean);
  if (ext && ext.length <= 12 && /^[a-z0-9.]+$/i.test(ext)) return ext.toLowerCase();
  return kind === 'image' ? '.bin' : '.attachment';
}

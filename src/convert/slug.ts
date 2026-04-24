export function slugify(input: string): string {
  const slug = input
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .replace(/-{2,}/g, '-');

  return slug || 'untitled';
}

export function datedSlug(title: string, modifiedOrCreated?: string): string {
  const date = modifiedOrCreated?.slice(0, 10);
  const slug = slugify(title);
  return date && /^\d{4}-\d{2}-\d{2}$/.test(date) ? `${date}-${slug}` : slug;
}

import TurndownService from 'turndown';
import { normalizeOneNoteHtml } from './normalizeOneNoteHtml.js';
import { buildFrontmatter, renderMarkdownWithFrontmatter } from './frontmatter.js';
import type { ConvertedPage, ConvertOptions } from './types.js';

export function convertOneNoteHtmlToMarkdown(html: string, options: ConvertOptions): ConvertedPage {
  const normalized = normalizeOneNoteHtml(html);
  const turndown = createTurndownService();
  const converted = turndown.turndown(normalized);
  const body = postProcessMarkdown(`# ${options.metadata.title}\n\n${converted}`, options.metadata.title);
  const frontmatter = buildFrontmatter(options.metadata, body, options.preset ?? 'generic');
  const markdown = renderMarkdownWithFrontmatter(frontmatter, body);

  return { markdown, frontmatter, body };
}

function createTurndownService(): TurndownService {
  const turndown = new TurndownService({
    headingStyle: 'atx',
    bulletListMarker: '-',
    codeBlockStyle: 'fenced',
    emDelimiter: '*',
    strongDelimiter: '**',
  });

  turndown.addRule('onenoteCheckbox', {
    filter: (node) => node.nodeName === 'INPUT' && (node as HTMLInputElement).getAttribute('type') === 'checkbox',
    replacement: (_content, node) => ((node as HTMLInputElement).hasAttribute('checked') ? '[x] ' : '[ ] '),
  });

  turndown.addRule('onenoteTodoDataTag', {
    filter: (node) => node.nodeName === 'SPAN' && /to-do|checkbox/i.test((node as HTMLElement).getAttribute('data-tag') ?? ''),
    replacement: (content, node) => {
      const tag = (node as HTMLElement).getAttribute('data-tag') ?? '';
      const checked = /completed|checked/i.test(tag);
      return `${checked ? '[x]' : '[ ]'} ${content}`;
    },
  });

  turndown.addRule('preserveTables', {
    filter: 'table',
    replacement: (_content, node) => tableToMarkdown(node as HTMLTableElement),
  });

  return turndown;
}

function tableToMarkdown(table: HTMLTableElement): string {
  const rows = Array.from(table.querySelectorAll('tr')).map((row) =>
    Array.from(row.querySelectorAll('th,td')).map((cell) => cleanCell(cell.textContent ?? '')),
  );

  if (rows.length === 0) return '';

  const [first, ...rest] = rows;
  const header = `| ${first.join(' | ')} |`;
  const divider = `| ${first.map(() => '---').join(' | ')} |`;
  const body = rest.map((row) => `| ${row.join(' | ')} |`).join('\n');
  return `\n\n${[header, divider, body].filter(Boolean).join('\n')}\n\n`;
}

function cleanCell(value: string): string {
  return value.replace(/\s+/g, ' ').replace(/\|/g, '\\|').trim();
}

function postProcessMarkdown(markdown: string, title: string): string {
  const escapedTitle = title.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const duplicateTitlePattern = new RegExp(`^# ${escapedTitle}\\n\\n# ${escapedTitle}\\n`, 'i');

  return markdown
    .replace(duplicateTitlePattern, `# ${title}\n`)
    .replace(/\n{3,}/g, '\n\n')
    .replace(/[ \t]+\n/g, '\n')
    .trim();
}

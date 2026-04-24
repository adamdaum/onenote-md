import { Command } from 'commander';
import { getAuthConfig } from '../auth/config.js';
import { GraphClient } from '../graph/client.js';
import { listNotebooks, listNotebookSections, listSectionPages } from '../graph/onenote.js';

interface ListOptions {
  notebookId?: string;
  sectionId?: string;
  json?: boolean;
}

export function makeListCommand(): Command {
  return new Command('list')
    .description('List OneNote resources via Microsoft Graph.')
    .argument('[resource]', 'Resource to list: notebooks, sections, pages', 'notebooks')
    .option('--notebook-id <id>', 'Notebook ID for listing sections')
    .option('--section-id <id>', 'Section ID for listing pages')
    .option('--json', 'Print raw JSON')
    .action(async (resource: string, options: ListOptions) => {
      const config = getAuthConfig();
      const graph = new GraphClient(config);

      if (resource === 'notebooks') {
        const notebooks = await listNotebooks(graph);
        printRows(notebooks.map((notebook) => ({
          id: notebook.id,
          name: notebook.displayName,
          modified: notebook.lastModifiedDateTime ?? '',
          webUrl: notebook.links?.oneNoteWebUrl?.href ?? '',
        })), options.json);
        return;
      }

      if (resource === 'sections') {
        if (!options.notebookId) throw new Error('Missing --notebook-id for `list sections`.');
        const sections = await listNotebookSections(graph, options.notebookId);
        printRows(sections.map((section) => ({
          id: section.id,
          name: section.displayName,
          modified: section.lastModifiedDateTime ?? '',
        })), options.json);
        return;
      }

      if (resource === 'pages') {
        if (!options.sectionId) throw new Error('Missing --section-id for `list pages`.');
        const pages = await listSectionPages(graph, options.sectionId);
        printRows(pages.map((page) => ({
          id: page.id,
          title: page.title,
          modified: page.lastModifiedDateTime ?? '',
          level: page.level ?? '',
          order: page.order ?? '',
          webUrl: page.links?.oneNoteWebUrl?.href ?? '',
        })), options.json);
        return;
      }

      throw new Error(`Unknown list resource: ${resource}. Expected notebooks, sections, or pages.`);
    });
}

function printRows(rows: Record<string, unknown>[], json = false): void {
  if (json) {
    console.log(JSON.stringify(rows, null, 2));
    return;
  }

  if (rows.length === 0) {
    console.log('No results.');
    return;
  }

  console.table(rows);
}

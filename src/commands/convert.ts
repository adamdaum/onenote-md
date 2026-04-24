import { readFile } from 'node:fs/promises';
import { Command } from 'commander';
import { convertOneNoteHtmlToMarkdown } from '../convert/htmlToMarkdown.js';
import { writeMarkdownPage } from '../output/writeMarkdownTree.js';
import type { OneNotePageMetadata } from '../convert/types.js';

interface ConvertCommandOptions {
  title?: string;
  notebook?: string;
  section?: string;
  out?: string;
  preset?: 'generic' | 'gbrain';
  created?: string;
  modified?: string;
}

export function makeConvertCommand(): Command {
  return new Command('convert')
    .description('Convert a saved OneNote HTML page to Markdown. Prototype command; no Microsoft auth required.')
    .argument('<html-file>', 'Path to a OneNote HTML file')
    .option('--title <title>', 'Page title. Defaults to the HTML filename without extension.')
    .option('--notebook <name>', 'Notebook name')
    .option('--section <name>', 'Section name')
    .option('--created <iso>', 'Created timestamp')
    .option('--modified <iso>', 'Modified timestamp')
    .option('--out <dir>', 'Output directory. If omitted, writes Markdown to stdout.')
    .option('--preset <preset>', 'Output preset: generic or gbrain', 'generic')
    .action(async (htmlFile: string, options: ConvertCommandOptions) => {
      const html = await readFile(htmlFile, 'utf8');
      const metadata: OneNotePageMetadata = {
        title: options.title ?? inferTitle(htmlFile),
        notebook: options.notebook,
        section: options.section,
        created: options.created,
        modified: options.modified,
        sourceHtmlPath: htmlFile,
      };
      const preset = options.preset === 'gbrain' ? 'gbrain' : 'generic';
      const converted = convertOneNoteHtmlToMarkdown(html, { metadata, preset });

      if (options.out) {
        const filePath = await writeMarkdownPage({ outDir: options.out, metadata, markdown: converted.markdown, preset });
        console.log(filePath);
      } else {
        process.stdout.write(converted.markdown);
      }
    });
}

function inferTitle(filePath: string): string {
  const base = filePath.split(/[\\/]/).pop() ?? 'Untitled';
  return base.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' ');
}

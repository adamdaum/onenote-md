import { Command } from 'commander';

export function makeExportCommand(): Command {
  return new Command('export')
    .description('Export OneNote pages to Markdown. Placeholder until Microsoft Graph auth is implemented.')
    .option('--out <dir>', 'Output directory')
    .option('--notebook <name>', 'Notebook name')
    .option('--preset <preset>', 'Output preset: generic or gbrain', 'generic')
    .action(() => {
      console.error('export requires Microsoft Graph auth, which is planned for the next milestone. Use `convert <html-file>` for the current prototype.');
      process.exitCode = 2;
    });
}

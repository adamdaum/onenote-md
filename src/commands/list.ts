import { Command } from 'commander';

export function makeListCommand(): Command {
  return new Command('list')
    .description('List OneNote resources. Placeholder until Microsoft Graph auth is implemented.')
    .argument('[resource]', 'Resource to list: notebooks, sections, pages')
    .action((resource = 'notebooks') => {
      console.error(`list ${resource} requires Microsoft Graph auth, which is planned for the next milestone.`);
      process.exitCode = 2;
    });
}

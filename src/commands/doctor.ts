import { Command } from 'commander';

export function makeDoctorCommand(): Command {
  return new Command('doctor')
    .description('Check local CLI readiness.')
    .action(() => {
      console.log('onenote-md prototype ready');
      console.log('- HTML converter: available');
      console.log(`- Microsoft Graph client ID: ${process.env.ONENOTE_MD_CLIENT_ID ? 'configured' : 'missing ONENOTE_MD_CLIENT_ID'}`);
      console.log(`- Microsoft tenant: ${process.env.ONENOTE_MD_TENANT_ID ?? 'common'}`);
      console.log('- Graph commands: auth login, auth status, list notebooks, list sections, list pages');
      console.log('- Full export: planned next');
    });
}

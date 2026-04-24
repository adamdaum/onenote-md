import { Command } from 'commander';

export function makeDoctorCommand(): Command {
  return new Command('doctor')
    .description('Check local CLI readiness.')
    .action(() => {
      console.log('onenote-md prototype ready');
      console.log('- HTML converter: available');
      console.log('- Microsoft Graph auth/export: planned next');
    });
}

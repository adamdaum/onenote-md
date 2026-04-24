#!/usr/bin/env node
import { Command } from 'commander';
import { makeAuthCommand } from './commands/auth.js';
import { makeConvertCommand } from './commands/convert.js';
import { makeDoctorCommand } from './commands/doctor.js';
import { makeExportCommand } from './commands/export.js';
import { makeListCommand } from './commands/list.js';

const program = new Command();

program
  .name('onenote-md')
  .description('Export OneNote pages into clean Markdown for AI-agent memory systems.')
  .version('0.1.0');

program.addCommand(makeDoctorCommand());
program.addCommand(makeAuthCommand());
program.addCommand(makeConvertCommand());
program.addCommand(makeListCommand());
program.addCommand(makeExportCommand());
program.addCommand(makeExportCommand('sync'));

program.parseAsync(process.argv).catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : String(error));
  process.exitCode = 1;
});

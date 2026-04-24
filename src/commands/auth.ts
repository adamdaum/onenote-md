import { Command } from 'commander';
import { getAuthConfig } from '../auth/config.js';
import { clearTokenCache } from '../auth/logout.js';
import { getAccounts, loginWithDeviceCode } from '../auth/msalDeviceCode.js';

export function makeAuthCommand(): Command {
  const auth = new Command('auth').description('Manage Microsoft Graph delegated auth.');

  auth
    .command('login')
    .description('Sign in with Microsoft device-code flow.')
    .action(async () => {
      const config = getAuthConfig();
      const result = await loginWithDeviceCode(config);
      console.log(`Signed in as ${result.account?.username ?? result.account?.name ?? 'Microsoft account'}.`);
    });

  auth
    .command('status')
    .description('Show cached Microsoft accounts.')
    .action(async () => {
      const config = getAuthConfig();
      const accounts = await getAccounts(config);
      if (accounts.length === 0) {
        console.log('Not signed in. Run `onenote-md auth login`.');
        return;
      }
      for (const account of accounts) {
        console.log(`${account.username ?? account.name ?? account.homeAccountId}`);
      }
    });

  auth
    .command('logout')
    .description('Delete the local MSAL token cache.')
    .action(async () => {
      const config = getAuthConfig();
      await clearTokenCache(config);
      console.log('Deleted local token cache.');
    });

  return auth;
}

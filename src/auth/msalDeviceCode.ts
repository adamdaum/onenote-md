import { PublicClientApplication, type AccountInfo, type AuthenticationResult } from '@azure/msal-node';
import type { AuthConfig } from './config.js';
import { createCachePlugin } from './tokenCache.js';

export function createPublicClient(config: AuthConfig): PublicClientApplication {
  return new PublicClientApplication({
    auth: {
      clientId: config.clientId,
      authority: config.authority,
    },
    cache: {
      cachePlugin: createCachePlugin(config),
    },
  });
}

export async function getAccounts(config: AuthConfig): Promise<AccountInfo[]> {
  const client = createPublicClient(config);
  return client.getTokenCache().getAllAccounts();
}

export async function loginWithDeviceCode(config: AuthConfig): Promise<AuthenticationResult> {
  const client = createPublicClient(config);
  const result = await client.acquireTokenByDeviceCode({
    scopes: config.scopes,
    deviceCodeCallback: (response) => {
      console.log(response.message);
    },
  });

  if (!result) throw new Error('Microsoft login did not return a token.');
  return result;
}

export async function acquireToken(config: AuthConfig): Promise<string> {
  const client = createPublicClient(config);
  const accounts = await client.getTokenCache().getAllAccounts();

  if (accounts.length > 0) {
    try {
      const silentResult = await client.acquireTokenSilent({
        account: accounts[0],
        scopes: config.scopes,
      });
      if (silentResult?.accessToken) return silentResult.accessToken;
    } catch {
      // Fall through to interactive device code when the cached token is expired or invalid.
    }
  }

  const result = await loginWithDeviceCode(config);
  return result.accessToken;
}

import { mkdir } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';

export const DEFAULT_SCOPES = ['User.Read', 'Notes.Read', 'offline_access'] as const;

export interface AuthConfig {
  clientId: string;
  tenantId: string;
  authority: string;
  scopes: string[];
  configDir: string;
  cachePath: string;
}

export function getAuthConfig(): AuthConfig {
  const clientId = process.env.ONENOTE_MD_CLIENT_ID;
  if (!clientId) {
    throw new Error([
      'Missing ONENOTE_MD_CLIENT_ID.',
      'Create a Microsoft Entra public client app registration, enable public client/native flows,',
      'then run: export ONENOTE_MD_CLIENT_ID=<application-client-id>',
    ].join(' '));
  }

  const tenantId = process.env.ONENOTE_MD_TENANT_ID ?? 'common';
  const configDir = process.env.ONENOTE_MD_CONFIG_DIR ?? path.join(os.homedir(), '.config', 'onenote-md');

  return {
    clientId,
    tenantId,
    authority: `https://login.microsoftonline.com/${tenantId}`,
    scopes: [...DEFAULT_SCOPES],
    configDir,
    cachePath: path.join(configDir, 'msal-cache.json'),
  };
}

export async function ensureConfigDir(config: Pick<AuthConfig, 'configDir'>): Promise<void> {
  await mkdir(config.configDir, { recursive: true, mode: 0o700 });
}

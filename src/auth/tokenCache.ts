import { readFile, rename, writeFile } from 'node:fs/promises';
import type { TokenCacheContext } from '@azure/msal-node';
import type { AuthConfig } from './config.js';
import { ensureConfigDir } from './config.js';

export async function readCache(cachePath: string): Promise<string> {
  try {
    return await readFile(cachePath, 'utf8');
  } catch (error: unknown) {
    if ((error as NodeJS.ErrnoException).code === 'ENOENT') return '';
    throw error;
  }
}

export async function writeCache(cachePath: string, contents: string): Promise<void> {
  const tempPath = `${cachePath}.${process.pid}.tmp`;
  await writeFile(tempPath, contents, { encoding: 'utf8', mode: 0o600 });
  await rename(tempPath, cachePath);
}

export function createCachePlugin(config: AuthConfig) {
  return {
    beforeCacheAccess: async (cacheContext: TokenCacheContext) => {
      await ensureConfigDir(config);
      const cache = await readCache(config.cachePath);
      cacheContext.tokenCache.deserialize(cache);
    },
    afterCacheAccess: async (cacheContext: TokenCacheContext) => {
      if (cacheContext.cacheHasChanged) {
        await ensureConfigDir(config);
        await writeCache(config.cachePath, cacheContext.tokenCache.serialize());
      }
    },
  };
}

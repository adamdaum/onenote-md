import { rm } from 'node:fs/promises';
import type { AuthConfig } from './config.js';

export async function clearTokenCache(config: AuthConfig): Promise<void> {
  try {
    await rm(config.cachePath);
  } catch (error: unknown) {
    if ((error as NodeJS.ErrnoException).code !== 'ENOENT') throw error;
  }
}

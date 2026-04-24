import { acquireToken } from '../auth/msalDeviceCode.js';
import type { AuthConfig } from '../auth/config.js';
import { GraphError } from './client.js';

export interface DownloadedResource {
  bytes: Buffer;
  contentType?: string;
}

export async function downloadGraphResource(config: AuthConfig, resourceUrl: string): Promise<DownloadedResource> {
  const token = await acquireToken(config);
  const response = await fetch(resourceUrl, {
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: '*/*',
    },
  });

  if (!response.ok) {
    const body = await response.text();
    throw new GraphError(`Microsoft Graph resource request failed: ${response.status} ${response.statusText}`, response.status, body);
  }

  return {
    bytes: Buffer.from(await response.arrayBuffer()),
    contentType: response.headers.get('content-type') ?? undefined,
  };
}

import { acquireToken } from '../auth/msalDeviceCode.js';
import type { AuthConfig } from '../auth/config.js';
import { GraphError } from './client.js';

export async function getPageHtml(config: AuthConfig, pageId: string): Promise<string> {
  const token = await acquireToken(config);
  const url = `https://graph.microsoft.com/v1.0/me/onenote/pages/${encodeURIComponent(pageId)}/content`;
  const response = await fetch(url, {
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: 'text/html,application/xhtml+xml',
    },
  });

  if (!response.ok) {
    const body = await response.text();
    throw new GraphError(`Microsoft Graph page content request failed: ${response.status} ${response.statusText}`, response.status, body);
  }

  return response.text();
}

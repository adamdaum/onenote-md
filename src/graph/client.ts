import { acquireToken } from '../auth/msalDeviceCode.js';
import type { AuthConfig } from '../auth/config.js';
import type { GraphCollection } from './types.js';

export class GraphError extends Error {
  constructor(message: string, readonly status: number, readonly body: string) {
    super(message);
    this.name = 'GraphError';
  }
}

export class GraphClient {
  constructor(private readonly config: AuthConfig, private readonly baseUrl = 'https://graph.microsoft.com/v1.0') {}

  async get<T>(pathOrUrl: string): Promise<T> {
    const token = await acquireToken(this.config);
    const url = pathOrUrl.startsWith('https://') ? pathOrUrl : `${this.baseUrl}${pathOrUrl}`;
    const response = await fetch(url, {
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: 'application/json',
      },
    });

    if (!response.ok) {
      const body = await response.text();
      throw new GraphError(`Microsoft Graph request failed: ${response.status} ${response.statusText}`, response.status, body);
    }

    return response.json() as Promise<T>;
  }

  async getAllPages<T>(pathOrUrl: string): Promise<T[]> {
    const results: T[] = [];
    let next: string | undefined = pathOrUrl;

    while (next) {
      const page: GraphCollection<T> = await this.get<GraphCollection<T>>(next);
      results.push(...page.value);
      next = page['@odata.nextLink'];
    }

    return results;
  }
}

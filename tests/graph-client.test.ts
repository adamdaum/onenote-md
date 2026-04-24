import { describe, expect, it } from 'vitest';
import { GraphClient } from '../src/graph/client.js';
import type { AuthConfig } from '../src/auth/config.js';

const config: AuthConfig = {
  clientId: 'test-client',
  tenantId: 'common',
  authority: 'https://login.microsoftonline.com/common',
  scopes: ['User.Read'],
  configDir: '/tmp/onenote-md-test',
  cachePath: '/tmp/onenote-md-test/msal-cache.json',
};

describe('GraphClient', () => {
  it('can be constructed with auth config', () => {
    const client = new GraphClient(config);
    expect(client).toBeInstanceOf(GraphClient);
  });
});

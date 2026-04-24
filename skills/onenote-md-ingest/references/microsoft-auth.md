# Microsoft Graph Auth Setup

`onenote-md` uses delegated Microsoft Graph auth. The CLI signs in as the user and requests read-only OneNote access.

## Required environment

```bash
export ONENOTE_MD_CLIENT_ID="<application-client-id>"
# Optional; defaults to common so personal + work/school accounts can sign in.
export ONENOTE_MD_TENANT_ID="common"
```

## Create an app registration

1. Go to Microsoft Entra admin center / App registrations.
2. Create a new registration.
3. Supported account types: choose the audience you want. For broad CLI testing, use personal Microsoft accounts and work/school accounts if available.
4. Authentication:
   - Add a mobile/desktop or public client platform if prompted.
   - Enable public client/native flows.
5. API permissions:
   - Microsoft Graph delegated permissions:
     - `User.Read`
     - `Notes.Read`
     - `offline_access`
6. Copy the application/client ID into `ONENOTE_MD_CLIENT_ID`.

No client secret is used. This is a public-client CLI.

## Login

```bash
npm run build
node dist/cli.js auth login
node dist/cli.js auth status
```

Tokens are cached at:

```txt
~/.config/onenote-md/msal-cache.json
```

Override the config directory with:

```bash
export ONENOTE_MD_CONFIG_DIR=/path/to/config
```

## First Graph command

```bash
node dist/cli.js list notebooks
```

Then use the notebook ID to list sections:

```bash
node dist/cli.js list sections --notebook-id "<notebook-id>"
```

Then use the section ID to list pages:

```bash
node dist/cli.js list pages --section-id "<section-id>"
```

## Current dependency audit note

As of the initial MSAL integration, `npm audit --omit=dev` reports a moderate advisory through `@azure/msal-node -> uuid`, with no available fix from npm audit. Track this upstream before public release; do not use `npm audit fix --force` blindly because it cannot currently resolve this advisory safely.

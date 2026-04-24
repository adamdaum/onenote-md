# onenote-md

Prototype CLI for converting Microsoft OneNote content into clean Markdown for AI-agent memory systems like OpenClaw and GBrain.

Current status:

- Local HTML-to-Markdown converter prototype works.
- Microsoft Graph delegated auth is scaffolded.
- `list notebooks`, `list sections`, and `list pages` are implemented.
- Full Graph export/sync is the next milestone.

## Install

```bash
npm install
npm run build
```

## Auth setup

See [`docs/MICROSOFT_AUTH.md`](docs/MICROSOFT_AUTH.md).

Short version:

```bash
export ONENOTE_MD_CLIENT_ID="<application-client-id>"
export ONENOTE_MD_TENANT_ID="common" # optional

node dist/cli.js auth login
node dist/cli.js auth status
node dist/cli.js list notebooks
```

## Prototype conversion usage

Convert a saved OneNote-ish HTML page to stdout:

```bash
node dist/cli.js convert fixtures/sample-page.html \
  --title "Project Idea" \
  --notebook "Personal Notes" \
  --section "AI Ideas" \
  --preset gbrain
```

Write to a Markdown tree:

```bash
node dist/cli.js convert fixtures/sample-page.html \
  --title "Project Idea" \
  --notebook "Personal Notes" \
  --section "AI Ideas" \
  --preset gbrain \
  --out ./exports
```

## Planned commands

```bash
onenote-md export --out ./exports/onenote
onenote-md export --notebook "Personal" --out ./exports/onenote --preset gbrain
```

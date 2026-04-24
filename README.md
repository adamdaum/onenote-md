# onenote-md

Prototype CLI for converting Microsoft OneNote content into clean Markdown for AI-agent memory systems like OpenClaw and GBrain.

Current status:

- Local HTML-to-Markdown converter prototype works.
- Microsoft Graph delegated auth is scaffolded.
- `list notebooks`, `list sections`, and `list pages` are implemented.
- Graph export to Markdown is implemented for notebooks/sections/pages. Image/resource asset download is implemented on a best-effort basis. Incremental sync skips unchanged pages using `manifest.json`.

## Install

```bash
npm install
npm run build
```

## Auth setup

See [`docs/MICROSOFT_AUTH.md`](docs/MICROSOFT_AUTH.md). For GBrain/OpenClaw workflows, see [`docs/GBRAIN_OPENCLAW_WORKFLOW.md`](docs/GBRAIN_OPENCLAW_WORKFLOW.md).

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

## Export from Microsoft Graph

After auth is configured:

```bash
node dist/cli.js list notebooks
node dist/cli.js export --out ./exports/onenote --preset gbrain
node dist/cli.js export --notebook "Personal" --out ./exports/onenote --preset gbrain
node dist/cli.js export --section-id "<section-id>" --out ./exports/onenote --preset gbrain
node dist/cli.js sync --out ./exports/onenote --preset gbrain
node dist/cli.js export --out ./exports/onenote --preset gbrain --force
node dist/cli.js export --out ./exports/onenote --preset gbrain --no-assets
```

Smoke-test one page without writing files:

```bash
node dist/cli.js export --out ./exports/onenote --preset gbrain --limit 1 --dry-run
```

Export writes a `manifest.json` alongside the Markdown tree. Re-running `export` or `sync` skips pages whose OneNote `lastModifiedDateTime` matches the manifest. Use `--force` to re-export unchanged pages.

## Planned next work

- Delete/move detection for pages removed or relocated in OneNote.
- Broader asset handling for embedded files and edge-case OneNote resource URLs.
- Better filtering by notebook/section name.
- Open-source packaging polish: license, examples, release workflow.
```

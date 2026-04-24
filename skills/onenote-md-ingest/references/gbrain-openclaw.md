# GBrain / OpenClaw Workflow

This project exports OneNote pages into a Markdown directory that agent-memory systems can ingest.

## Recommended layout

Use the GBrain preset:

```bash
node dist/cli.js sync --out ./exports/onenote --preset gbrain
```

Output shape:

```txt
exports/onenote/
  manifest.json
  sources/
    onenote/
      <notebook>/
        <section>/
          <date-title>.md
          assets/
            ...
```

Each Markdown page includes YAML frontmatter with source traceability:

```yaml
type: source_note
source: onenote
notebook: ...
section: ...
title: ...
created: ...
modified: ...
onenote_page_id: ...
onenote_web_url: ...
content_hash: ...
tags:
  - onenote
  - imported
```

## GBrain import

After exporting Markdown:

```bash
gbrain import ./exports/onenote
```

For repeat use:

```bash
node dist/cli.js sync --out ./exports/onenote --preset gbrain
gbrain import ./exports/onenote
```

`sync` skips pages unchanged since the last export according to `manifest.json`.

Use `--force` when you change converter behavior and want all Markdown regenerated:

```bash
node dist/cli.js sync --out ./exports/onenote --preset gbrain --force
gbrain import ./exports/onenote
```

## OpenClaw usage pattern

An agent should:

1. Run `node dist/cli.js doctor`.
2. Confirm Microsoft Graph auth is configured.
3. Run a small dry run:

   ```bash
   node dist/cli.js sync --out ./exports/onenote --preset gbrain --limit 5 --dry-run
   ```

4. Run real sync:

   ```bash
   node dist/cli.js sync --out ./exports/onenote --preset gbrain
   ```

5. Inspect `manifest.json` and a few generated Markdown pages.
6. If GBrain is installed, import the directory:

   ```bash
   gbrain import ./exports/onenote
   ```

## Current limitations

- The tool exports source notes; it does not synthesize GBrain-style compiled-truth pages.
- Image/resource download is best-effort and depends on OneNote Graph resource URLs in returned HTML.
- Removed or moved pages are not yet pruned from the export directory.
- Microsoft Graph auth requires a public-client app registration and delegated `Notes.Read` permission.

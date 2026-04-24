---
name: onenote-md-ingest
description: Export Microsoft OneNote notebooks, sections, and pages to Markdown for AI-agent memory systems. Use when an agent needs to sync OneNote content into OpenClaw memory, GBrain, or another Markdown-based knowledge base; validate Microsoft Graph auth; run onenote-md export/sync; inspect generated Markdown/frontmatter/assets; and optionally import the result into GBrain.
---

# OneNote Markdown Ingest

Use the local `onenote-md` CLI to sync OneNote pages into a Markdown tree suitable for OpenClaw, GBrain, or other agent memory systems.

## Workflow

1. Locate the `onenote-md` repo or package.
2. Run readiness checks:

   ```bash
   npm run build
   node dist/cli.js doctor
   node dist/cli.js auth status
   ```

3. If auth is missing, ask the user for a Microsoft Entra public-client app ID and guide device-code login:

   ```bash
   export ONENOTE_MD_CLIENT_ID="<client-id>"
   node dist/cli.js auth login
   ```

4. Inspect available OneNote content:

   ```bash
   node dist/cli.js list notebooks
   node dist/cli.js list sections --notebook-id "<notebook-id>"
   node dist/cli.js list pages --section-id "<section-id>"
   ```

5. Dry-run before writing many files:

   ```bash
   node dist/cli.js sync --out ./exports/onenote --preset gbrain --limit 10 --dry-run
   ```

6. Sync Markdown:

   ```bash
   node dist/cli.js sync --out ./exports/onenote --preset gbrain
   ```

7. Inspect `manifest.json` and sample Markdown files. Verify frontmatter includes `source: onenote`, notebook/section/title, timestamps, OneNote IDs/URLs, and content hash.

8. If GBrain is installed and the user wants import, run:

   ```bash
   gbrain import ./exports/onenote
   ```

## Options

- Use `--notebook "<name>"` or `--notebook-id "<id>"` to limit scope.
- Use `--section-id "<id>"` for a single section.
- Use `--force` after converter changes to regenerate unchanged pages.
- Use `--no-assets` if asset download is noisy or unnecessary.
- Use `--preset generic` for a neutral Markdown tree instead of GBrain-style `sources/onenote/...`.

## Quality checks

Run:

```bash
npm run check
```

For live smoke testing:

```bash
node dist/cli.js sync --out /tmp/onenote-md-smoke --preset gbrain --limit 1 --no-assets
node dist/cli.js sync --out /tmp/onenote-md-smoke --preset gbrain --limit 1 --no-assets
```

The second run should skip the unchanged page.

## References

- For Microsoft auth details, read `references/microsoft-auth.md`.
- For GBrain/OpenClaw import guidance, read `references/gbrain-openclaw.md`.

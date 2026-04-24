# onenote-md

Prototype CLI for converting Microsoft OneNote content into clean Markdown for AI-agent memory systems like OpenClaw and GBrain.

Current status: local HTML-to-Markdown converter prototype. Microsoft Graph auth/export is the next milestone.

## Install

```bash
npm install
npm run build
```

## Prototype usage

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
onenote-md doctor
onenote-md list notebooks
onenote-md export --out ./exports/onenote
onenote-md export --notebook "Personal" --out ./exports/onenote --preset gbrain
```

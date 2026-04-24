# Research Spike 001 - OneNote to Markdown Agent Memory Ingestion

Date: 2026-04-24
Owner: onenotetomdappbuilder bot
Status: Complete enough for MVP direction

## Objective

Verify the first implementation path for a tool that exports OneNote content to clean Markdown for OpenClaw, GBrain, and similar agent-memory systems.

## Executive Recommendation

Start with a standalone TypeScript CLI that uses Microsoft Graph delegated auth to read OneNote notebooks/pages, converts page HTML to Markdown, and writes a stable Markdown directory.

Then add:

1. A `--preset gbrain` output mode.
2. An OpenClaw skill wrapper that instructs agents how to run the CLI, validate output, and import/sync into memory systems.
3. Later, optional richer integrations with GBrain or other brain systems.

Do **not** start with a GUI app or a tightly coupled GBrain plugin. The reusable asset is the OneNote-to-Markdown exporter.

## Key Findings

### 1. Microsoft Graph is the best first export path

Microsoft Graph exposes OneNote notebooks, sections, pages, page HTML content, and binary resources.

Useful API shape:

```http
GET https://graph.microsoft.com/v1.0/me/onenote/notebooks
GET https://graph.microsoft.com/v1.0/me/onenote/notebooks/{id}/sections
GET https://graph.microsoft.com/v1.0/me/onenote/sections/{section-id}/pages?pagelevel=true
GET https://graph.microsoft.com/v1.0/me/onenote/pages/{page-id}/content
GET https://graph.microsoft.com/v1.0/me/onenote/resources/{resource-id}/$value
```

Important details:

- OneNote Graph API applies to consumer notebooks on OneDrive and enterprise notebooks on Microsoft 365.
- Page collection calls default to 20 entries and return `@odata.nextLink` for pagination.
- `top` supports up to 100 entries.
- `pagelevel=true` can preserve page hierarchy/order within a section.
- Page content is returned as HTML.
- Image/file resources are referenced from returned HTML and can be fetched separately.
- Microsoft explicitly flags backup/restore scenarios as an API limitation. Our MVP should position itself as export/sync for agent ingestion, not full-fidelity OneNote backup/restore.

Sources:

- Microsoft Graph OneNote content and structure: https://learn.microsoft.com/en-us/graph/onenote-get-content
- Microsoft Graph list OneNote pages: https://learn.microsoft.com/en-us/graph/api/onenote-list-pages?view=graph-rest-1.0

### 2. Delegated auth is the right MVP auth model

Microsoft Graph OneNote app-only auth is no longer supported as of 2025-03-31. The CLI should use delegated auth, meaning the signed-in user grants access and the tool reads notebooks on that user's behalf.

Use MSAL Node with device-code flow first because it is CLI-friendly and avoids needing a local redirect server.

Recommended MVP scopes:

```txt
User.Read
Notes.Read
offline_access
```

Potential later scopes:

```txt
Notes.Read.All
Notes.ReadWrite
```

Avoid write scopes until there is a specific need. This project should be read/export-first.

Sources:

- OneNote API overview, app-only auth note: https://learn.microsoft.com/graph/integrate-with-onenote
- Microsoft Graph permissions reference, Notes.Read: https://learn.microsoft.com/en-us/graph/permissions-reference
- MSAL Node device-code flow: https://learn.microsoft.com/en-us/entra/msal/javascript/node/acquire-token-requests

### 3. GBrain wants Markdown directories, so exporter-first is aligned

GBrain's documented standalone path is to initialize the brain and run:

```bash
gbrain import /path/to/markdown/wiki/
```

Its v0 docs describe importing Markdown directories, parsing frontmatter/body, computing content hashes for idempotency, chunking content, and embedding it. This means a OneNote exporter does not need to be deeply coupled to GBrain to be valuable.

GBrain also describes skills as Markdown recipes, not necessarily code-heavy plugins. That supports a two-layer approach:

1. CLI does export/conversion.
2. GBrain/OpenClaw skill recipe tells agents how to use the CLI and maintain the imported content.

Sources:

- GBrain v0 docs: https://github.com/garrytan/gbrain/blob/master/docs/GBRAIN_V0.md
- GBrain infrastructure layer: https://github.com/garrytan/gbrain/blob/master/docs/architecture/infra-layer.md
- GBrain README: https://github.com/garrytan/gbrain/blob/master/README.md

## Proposed MVP Architecture

```txt
Microsoft account
  -> MSAL device-code auth
  -> Microsoft Graph OneNote API
  -> raw page metadata + HTML + resources
  -> HTML normalization
  -> Markdown conversion
  -> filesystem writer
  -> optional GBrain/OpenClaw import/sync docs
```

## Recommended Repo Structure

```txt
onenote-md/
  README.md
  LICENSE
  package.json
  tsconfig.json
  src/
    cli.ts
    auth/
      msalDeviceCode.ts
      tokenCache.ts
    graph/
      client.ts
      notebooks.ts
      sections.ts
      pages.ts
      resources.ts
    convert/
      htmlToMarkdown.ts
      normalizeOneNoteHtml.ts
      frontmatter.ts
      slug.ts
    output/
      writeMarkdownTree.ts
      manifest.ts
      gbrainPreset.ts
    commands/
      export.ts
      list.ts
      sync.ts
      doctor.ts
  fixtures/
    sample-page.html
  tests/
    convert.test.ts
    slug.test.ts
    manifest.test.ts
  docs/
    gbrain.md
    openclaw.md
    microsoft-auth.md
```

## Suggested CLI UX

```bash
# Inspect account/notebooks
onenote-md doctor
onenote-md list notebooks
onenote-md list sections --notebook "Personal"

# Export everything visible to the signed-in user
onenote-md export --out ./exports/onenote

# Export one notebook
onenote-md export --notebook "Personal" --out ./exports/onenote

# Export with GBrain-friendly formatting
onenote-md export --notebook "Personal" --out ./brain/onenote --preset gbrain

# Later: incremental sync
onenote-md sync --out ./brain/onenote --since 2026-01-01
```

## Output Layout

Default generic layout:

```txt
out/
  manifest.json
  notebooks/
    personal/
      _notebook.md
      ideas/
        _section.md
        2026-04-24-example-page.md
        assets/
          2026-04-24-example-page-image-1.png
```

GBrain preset layout:

```txt
out/
  sources/
    onenote/
      personal/
        ideas/
          example-page.md
```

## Markdown Frontmatter Draft

```yaml
---
type: source_note
source: onenote
notebook: Personal
section: Ideas
section_path: Personal/Ideas
title: Example Page
slug: sources/onenote/personal/ideas/example-page
created: 2026-04-01T12:00:00Z
modified: 2026-04-22T18:30:00Z
onenote_page_id: "..."
onenote_self_url: "..."
onenote_web_url: "..."
content_hash: "sha256:..."
tags:
  - onenote
  - imported
---
```

Body shape:

```markdown
# Example Page

> Imported from OneNote notebook `Personal`, section `Ideas`.

Converted body content.

---

## Import timeline

- 2026-04-24: Exported from OneNote by `onenote-md`.
```

For GBrain, consider mapping the OneNote content into either:

1. A plain source-note page with the content as body; or
2. A GBrain-style page with a brief generated/hand-authored compiled-truth area plus a timeline entry containing the imported OneNote source.

For MVP, choose option 1 to avoid making claims/summaries the tool cannot verify.

## Conversion Risks

### HTML fidelity

OneNote HTML may contain layout-specific structure. The converter should normalize before Markdown conversion:

- Remove irrelevant spans/styles.
- Preserve headings, paragraphs, lists, links, tables, code-ish blocks, and images.
- Convert checkboxes/to-do tags where possible.
- Keep a raw HTML sidecar option for debugging.

### Attachments/images

Images and file attachments are referenced in returned HTML. MVP should:

- Download images by default if feasible.
- Save attachments behind an explicit `--include-attachments` flag.
- Rewrite Markdown links to local asset paths.

### Incremental sync

Graph page metadata includes modified timestamps. MVP can use a manifest with page ID + last modified + content hash. Later sync should skip unchanged pages and update moved/renamed pages carefully.

### API limits and pagination

The exporter must handle Graph pagination (`@odata.nextLink`) from day one. It should also implement retry/backoff around 429/5xx responses.

## MVP Implementation Plan

### Step 1 - Prototype converter without auth

- Create TypeScript package.
- Add `turndown` or equivalent HTML-to-Markdown converter.
- Add sample OneNote HTML fixture.
- Convert fixture to Markdown with frontmatter.
- Test headings, lists, links, tables, images, and checkboxes.

### Step 2 - Add Graph auth/list

- Add MSAL Node.
- Implement device-code login.
- Implement `doctor` and `list notebooks`.
- Verify personal Microsoft and/or Microsoft 365 account behavior.

### Step 3 - Export pages

- Fetch notebook/section/page metadata.
- Fetch page HTML content.
- Download image resources.
- Write Markdown tree + manifest.

### Step 4 - GBrain/OpenClaw docs

- Add `--preset gbrain` output conventions.
- Document `gbrain import ./exports/onenote`.
- Add OpenClaw skill recipe later.

## Decisions Made

1. MVP should be CLI-first, not GUI-first.
2. MVP should be read/export-first using delegated Microsoft Graph auth.
3. MVP should produce generic Markdown first, with GBrain-specific conventions as an optional preset.
4. MVP should not claim to be a full OneNote backup/restore tool.
5. MVP should preserve source IDs/URLs/timestamps in frontmatter for traceability.

## Open Questions for Adam

1. Is the target OneNote account personal Microsoft, work/school Microsoft 365, or both?
2. Should the initial repo/package name be `onenote-md`, `onenote-to-md`, `onenote-to-agent-md`, or Weststack-branded?
3. For v1, are images required or can we ship text-only first?
4. Should the public project live under Adam's personal GitHub or Weststack?

## Next Recommended Action

Create the initial TypeScript CLI skeleton and implement the no-auth converter prototype using saved OneNote HTML fixtures. This lets us make conversion quality visible before touching Microsoft auth.

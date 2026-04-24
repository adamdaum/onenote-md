# OneNote to Markdown / Agent Memory Ingestion Project Brief

## Problem

Adam has valuable notes in Microsoft OneNote, but AI agents and agent memory systems work best with plain-text, file-based, citation-friendly formats. The core pain point is making OneNote notes easy to export, normalize, and ingest as Markdown so systems like OpenClaw and memory plugins such as GBrain can use them as durable context.

## Primary Goal

Build an open-source tool, plugin, skill, or workflow that converts OneNote content into clean Markdown optimized for AI-agent ingestion.

## Target Consumers

- OpenClaw workspace memory files
- GBrain import/search workflows
- Other agent memory systems that ingest Markdown directories
- Human users who want portable notes outside OneNote

## Product Hypothesis

A focused OneNote-to-Markdown ingestion tool can become useful developer infrastructure for people who already have years of notes trapped in OneNote and want those notes available to AI agents.

## Strategic Goals

1. Solve Adam's immediate workflow: convert OneNote notes into useful Markdown for personal agent memory.
2. Package the solution so others can use it with minimal setup.
3. Make the project public/open-source if the implementation is solid.
4. Use the project as brand-building for Adam Daum and Weststack, LLC.

## Possible Forms

### Option A: Standalone CLI

A CLI that exports/imports OneNote notes and writes Markdown files.

Pros:
- Easy to test and distribute.
- Works across agent systems.
- Good foundation for plugins later.

Cons:
- Requires user setup for Microsoft auth/export.

### Option B: OpenClaw Skill

An OpenClaw skill that guides an agent through exporting/importing OneNote content.

Pros:
- Fast to ship.
- Fits Adam's current usage.
- Good docs/story for agent workflows.

Cons:
- Less useful outside OpenClaw unless paired with a CLI.

### Option C: GBrain Ingestion Adapter

A GBrain-oriented importer that emits GBrain-friendly Markdown and optionally runs `gbrain import`.

Pros:
- Clear niche: OneNote → GBrain.
- Strong positioning around agent memory.

Cons:
- Tied to GBrain conventions and changes.

### Option D: Browser/Desktop App

A GUI app for connecting OneNote, previewing conversions, and exporting Markdown.

Pros:
- More accessible to non-developers.

Cons:
- Bigger scope, slower MVP.

## Recommended MVP

Build a standalone TypeScript CLI first, with an optional OpenClaw skill wrapper.

Working name: `onenote-md` or `onenote-to-agent-md`.

MVP command shape:

```bash
onenote-md export --out ./brain-import/onenote
onenote-md export --notebook "Notebook Name" --out ./brain-import/onenote
onenote-md sync --out ./brain-import/onenote --since 2026-01-01
onenote-md gbrain-import --out ./brain-import/onenote
```

## MVP Features

1. Authenticate with Microsoft Graph.
2. List OneNote notebooks, sections, and pages.
3. Export selected pages.
4. Convert OneNote page HTML to clean Markdown.
5. Preserve notebook/section/page hierarchy as folders.
6. Preserve metadata frontmatter:
   - source: OneNote
   - notebook
   - section
   - page title
   - created/modified timestamps
   - source URL or OneNote ID
7. Save attachments/images when practical.
8. Produce an ingest summary.
9. Make output idempotent so re-running does not duplicate notes.

## Agent-Friendly Markdown Shape

```markdown
---
source: onenote
notebook: Work
section: Ideas
title: Example Page
created: 2026-04-01T12:00:00Z
modified: 2026-04-22T18:30:00Z
onenote_id: ...
source_url: ...
tags: [onenote]
---

# Example Page

Clean converted Markdown content here.
```

## Open Questions

1. Should the first version use Microsoft Graph directly, local OneNote export files, or both?
2. Is Adam's OneNote account personal Microsoft, work/school Microsoft 365, or both?
3. Should output optimize for generic Markdown first or GBrain conventions first?
4. How important are images, embedded files, and handwritten/OCR content for v1?
5. Should this live under Adam's GitHub, Weststack, or a neutral project org?

## Initial Milestones

### Milestone 1: Research spike

- Verify Microsoft Graph OneNote APIs and auth flow.
- Inspect GBrain import expectations.
- Define Markdown schema.
- Decide CLI package name and repo structure.

### Milestone 2: Local converter prototype

- Convert saved OneNote HTML/page samples into Markdown.
- Validate formatting quality.
- Write tests for headings, lists, tables, images, links, and metadata.

### Milestone 3: Graph export prototype

- Authenticate with Microsoft Graph.
- List notebooks/sections/pages.
- Fetch page HTML.
- Write Markdown files.

### Milestone 4: Agent-memory polish

- Add frontmatter.
- Add incremental sync.
- Add dry-run/report mode.
- Add GBrain/OpenClaw usage docs.

### Milestone 5: Public launch package

- README with problem/solution story.
- Demo GIF or terminal recording.
- Blog post for adamdaum.com / weststack.io.
- OSS license, contribution guide, examples.

## Positioning

> Turn years of OneNote notes into clean Markdown your AI agents can actually use.

Secondary positioning:

> A bridge from Microsoft OneNote to local-first AI memory systems like OpenClaw and GBrain.

# Examples

## `sample-gbrain-export`

Sanitized output generated from `fixtures/sample-page.html`:

```bash
npm run build
node dist/cli.js convert fixtures/sample-page.html \
  --title "Project Idea" \
  --notebook "Personal Notes" \
  --section "AI Ideas" \
  --created "2026-04-01T12:00:00Z" \
  --modified "2026-04-24T18:00:00Z" \
  --preset gbrain \
  --out examples/sample-gbrain-export
```

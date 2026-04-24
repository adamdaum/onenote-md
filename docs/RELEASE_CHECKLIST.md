# Release Checklist

Use this before publishing the first public release.

## Code quality

- [ ] `npm run check` passes.
- [ ] `npm audit --omit=dev` is reviewed.
- [ ] Live smoke test succeeds with `--limit 1`.
- [ ] Repeated export skips unchanged pages.
- [ ] `--force` re-exports unchanged pages.

## Docs

- [ ] README install/auth/export flow is current.
- [ ] Microsoft auth setup is tested from a clean environment.
- [ ] GBrain/OpenClaw workflow docs are current.
- [ ] Example output is sanitized.
- [ ] Known limitations are explicit.

## Packaging

- [ ] `LICENSE` is present.
- [ ] `.env.example` is present.
- [ ] `dist-skills/onenote-md-ingest.skill` is regenerated after skill changes.
- [ ] Package name is confirmed.
- [ ] Repository owner is confirmed: Adam personal, Weststack, or neutral org.

## Launch

- [ ] Add screenshots/GIF or terminal recording.
- [ ] Write blog post draft for adamdaum.com / weststack.io.
- [ ] Prepare short launch copy.

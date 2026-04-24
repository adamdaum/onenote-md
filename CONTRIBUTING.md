# Contributing

Thanks for considering a contribution to `onenote-md`.

## Local setup

```bash
npm install
npm run check
```

## Development workflow

1. Create a focused branch.
2. Add or update tests for converter/export behavior.
3. Run `npm run check` before opening a PR.
4. If changing Microsoft Graph behavior, include a dry-run or smoke-test note in the PR.

## Areas that need help

- Real-world OneNote HTML fixtures and conversion edge cases.
- Better asset/resource handling for images and embedded files.
- Delete/move detection for pages removed or relocated in OneNote.
- GBrain/OpenClaw workflow polish.
- Windows/macOS/Linux CLI packaging.

## Security and privacy

Do not commit:

- Microsoft client secrets. This CLI should not need them.
- Access tokens or MSAL cache files.
- Private OneNote exports from real users.
- `.env` files.

Use sanitized fixtures for tests.

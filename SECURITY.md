# Security Policy

`onenote-md` reads private OneNote data and writes it to local Markdown files. Treat exported content as sensitive.

## Supported versions

This project is pre-1.0. Security fixes target the current main branch until a release policy is established.

## Reporting a vulnerability

Please report security issues privately to the maintainer before opening a public issue.

Maintainer: Adam Daum / Weststack, LLC

## Design notes

- The CLI uses Microsoft Graph delegated auth.
- No client secret is required or expected.
- Tokens are cached locally by MSAL under `~/.config/onenote-md/` unless overridden.
- Exports may contain private note content, images, links, and metadata.

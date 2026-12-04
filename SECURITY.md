# Security policy

## Scope

This repository is a static public portfolio. It has no login, database, admin panel, server-side code, analytics, or third-party scripts.

## Reporting

Please report a suspected issue through GitHub's private vulnerability reporting:

`https://github.com/geass96/agentreadylab-site/security/advisories/new`

Do not open a public issue for a live secret, personal data, or an unpatched weakness.

## Controls in this repository

- **CSP:** `build.mjs` injects a Content-Security-Policy meta tag into every output page. `default-src` is `'self'`; scripts are limited to same-origin files plus a SHA-256 hash for the home-page JSON-LD block; no third-party origins are allowed.
- **No third-party scripts:** the only script is local `assets/site.js`; no tag managers, analytics, fonts, or embeds.
- **Dependency lock:** no runtime npm dependencies; `package-lock.json` records the empty dependency tree.
- **Least-privilege deployment:** the Pages workflow requests only `contents: read`, `pages: write`, and `id-token: write`.
- **Public history:** this repository was created fresh for the public site; it does not contain the private infrastructure repository's history.
- **Secret scanning:** public repositories are expected to have secret scanning enabled by default. Confirm under Settings → Code security after the first push.
- **Content boundary:** no credentials, private keys, snapshot IDs, internal hostnames, precise schedules, or unpatched vulnerability details are intentionally published.

## Known limitation

GitHub Pages does not allow arbitrary response headers. CSP is delivered through a meta tag; `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`, and HSTS require a custom proxy or host and are not claimed here. This is tracked as a residual risk in the public risk register.

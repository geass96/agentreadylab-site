# Agent-ready Infrastructure Lab — public site

Public static source for the Agent-ready Infrastructure Lab portfolio.

- Public URL: `https://agentreadylab.geis.de5.net/`
- Hosting: Cloudflare proxy in front of a static site on a private VPS; publishing is an operator-only manual step.
- Author: Kylin
- Contact: `hello@agentreadylab.geis.de5.net` (placeholder; mail routing is not active yet)

## What is in this repository

| Path | Purpose |
| --- | --- |
| `*.html` | Seven static pages: home, system, knowledge, recovery, risk, changes, product appendix |
| `assets/` | CSS, progressive-enhancement JS, OG image, favicon |
| `data/status.json` | Public status, six allowlisted fields only |
| `data/status.schema.json` | JSON Schema with `additionalProperties: false` |
| `data/changes.md` | Structured public changelog: date, type, title, why, verification, rollback, status |
| `build.mjs` | Validates status/changes, injects status and CSP, checks links, writes `dist/` |
| `docs/runbook.md` | 30-minute update and rollback runbook |

## Build locally

Requirements: Node.js 20 or newer. No runtime dependencies.

```bash
node build.mjs
```

The script fails on:

- `status.json` keys outside the six-field allowlist;
- invalid date/count types;
- a `changes.md` entry missing any of the four required fields;
- a page referencing an unknown status key;
- a broken internal link or anchor.

Output goes to `dist/` (7 HTML pages, 4 assets, `data/`).

## Update

1. Edit `data/status.json` and/or append a `data/changes.md` entry.
2. Run `node build.mjs`.
3. Commit and push the source to `main`.
4. Package `dist/` and publish it through the operator deployment record.
5. Follow `docs/runbook.md` for live verification and rollback.

Do not put credentials, precise schedules, snapshot IDs, internal paths, hostnames, or unpatched vulnerability details in this repository.

## Security posture

- No login, database, admin panel, analytics, or third-party scripts.
- CSP is generated at build time and injected as a `<meta http-equiv="Content-Security-Policy">` tag; the only inline script is the home-page JSON-LD block, allowlisted by SHA-256.
- `package.json` has zero runtime dependencies; `package-lock.json` records the empty dependency tree.
- The hosting proxy adds `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, and a restrictive `Permissions-Policy` header.
- GitHub Pages is not the deployment path. The repository does not claim a Pages deployment or a Pages-specific response-header posture.
- Secret scanning is expected to be on by default for this public repository; confirm under **Settings → Code security** after account-level access is available.

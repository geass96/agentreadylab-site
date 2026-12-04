# 30-minute update and rollback runbook

Scope: public static site `agentreadylab-site`. One update = one status refresh + one changelog entry + one build + one operator deploy. The public repository is the source of truth; publishing is an operator-only manual step.

Target: under 30 minutes, including verification. If it takes longer, reduce the update scope rather than editing more pages by hand.

## Preconditions

- Node.js 20 or newer.
- Write access to `geass96/agentreadylab-site`.
- Operator access to the static hosting deployment record, including its previous-release pointer.
- The live URL open in a private browser window: `https://agentreadylab.geis.de5.net/`.

## Update (about 20 minutes)

1. **Edit status (5 min).** Open `data/status.json`. Keep exactly these six keys; do not add fields.
   - `last_backup`: `YYYY-MM` or `YYYY-MM-DD`
   - `last_incremental_copy`: `YYYY-MM` or `YYYY-MM-DD`
   - `last_restore_drill`: date, or `null` for “未演练”
   - `cards`: integer
   - `open_risks`: integer
   - `last_verified`: `YYYY-MM-DD`
2. **Add one change (7 min).** Append one entry to `data/changes.md`:
   - heading: `## YYYY-MM-DD · type · title`
   - fields: `为什么`, `怎么验证`, `怎么回滚`, `状态`
   - no credentials, snapshot IDs, hostnames, precise schedules, or internal paths.
3. **Build and validate (3 min).**

   ```bash
   node build.mjs
   ```

   Expected: `BUILD OK`, `STATUS OK`, `CHANGES OK`; zero missing links.
4. **Preview (3 min).** Open `dist/index.html` and `dist/changes.html` locally. Check:
   - status values match `status.json`;
   - the new change appears once;
   - no horizontal scroll at 390 px;
   - no browser console CSP errors.
5. **Publish source (1 min).** Commit to `main` with a message such as `status: refresh 2026-12` and push. This updates the public source; it does not publish the live site by itself.
6. **Publish the built site (2 min).** Package the contents of `dist/` (the archive root must contain `index.html`) and submit it through the operator deployment record. Keep the previous release pointer; it is the rollback target.
7. **Verify live (5 min).**
   - `https://agentreadylab.geis.de5.net/` returns 200.
   - `/changes`, `/changes/`, `/system`, `/knowledge`, `/recovery`, `/risk`, `/product` return 200.
   - `/data/status.json` and `/assets/styles.css` return 200; an unknown path returns 404.
   - The new status and change are visible after a hard refresh.
   - Response headers include `X-Content-Type-Options: nosniff`, `Referrer-Policy`, and `Permissions-Policy`.

## Rollback (about 10 minutes)

1. Open the current successful deployment record and confirm its previous-release pointer.
2. Trigger the record's rollback action; it switches the site back to the previous release and runs the origin check.
3. Confirm the live root, `/changes/`, and one deep route still return 200; confirm an unknown path still returns 404.
4. Record the rollback in `data/changes.md` with type `回滚`, the reason, verification, and status.
5. If the rollback itself fails, stop editing. Do not hand-edit `dist/`; restore the last known-good release directory or re-publish the last known-good artifact.

## Verification record

| Date | Action | Release / job | Result | Notes |
| --- | --- | --- | --- | --- |
| 2026-12-04 | First manual deploy | v1 · `69626491-73ef-4008-97fe-ccf47f74dadb` | succeeded | Public root, 6 routes, 4 assets, and 404 checked |
| 2026-12-04 | Rollback drill | v2 → v1 · `70725876-7606-4d57-a23a-4f962325880e` | rolled_back | Root and `/changes/` remained 200 after rollback |
| 2026-12-04 | Final deploy | v4 · `6076ccb5-2ad1-4a87-8d97-f7d0c370bb9d` | succeeded | Previous live release; 9 changes |
| 2026-12-04 | Wording fix | v5 · `f3a495c8-325c-4d5c-ac6f-e05787a417f0` | succeeded | P7 final release; 10 changes, secret scanning wording corrected; P9 rollback target |
| 2026-12-04 | P9 G3 deploy | v1 · `6c95b7b8-7692-4698-af2a-08d073e7c2c6` | succeeded | 14-entry `agentreadylab-dist-v1.zip`, SHA-256 `59e395a4…`; 11 changes, 199 cards / 27 projects / 160 active; GitHub contact |
| 2026-12-04 | P9 changelog fix | v1 · `d9661256-a0f3-4348-aa76-e5b6f45e3cee` | succeeded | Current live release; changelog status changed from候选 to已发布; SHA-256 `3d0bcbfe…`; routes, status, headers, leaks, and 404 rechecked |

## Stop conditions

- A secret or personal datum appears in the diff: stop, remove it, rotate if needed, and do not push.
- `status.json` needs a field outside the six-key allowlist: change the schema and build validator first; do not sneak it in.
- The update would take more than 30 minutes: cut the change to one status value or defer it.
- Deployment fails twice with the same error: stop, inspect the deployment log, and switch back to the last known-good release.
- Live verification shows a 5xx, a certificate error, or a route that only works with a trailing slash: stop and roll back before editing more content.

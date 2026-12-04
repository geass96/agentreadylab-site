# 30-minute update and rollback runbook

Scope: public static site `agentreadylab-site`. No server login, no database, no live API. One update = one status refresh + one changelog entry + one manual deploy.

Target: under 30 minutes, including verification. If it takes longer, reduce the update scope rather than editing more pages by hand.

## Preconditions

- Node.js 20 or newer.
- Write access to `geass96/agentreadylab-site`.
- The Pages workflow is green on `main`.
- You have the current live URL open in a private browser window.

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
5. **Publish (2 min).** Commit to `main` with a message such as `status: refresh 2026-12` and push. The Pages workflow builds `dist/` and deploys it.
6. **Verify live (5 min).**
   - Workflow run is green.
   - `https://geass96.github.io/agentreadylab-site/` returns 200.
   - The new status and change are visible after a hard refresh.
   - If the custom domain is configured, repeat against `https://agentreadylab.geis.de5.net/`.

## Rollback (about 10 minutes)

1. Open the last green deployment / commit on `main`.
2. Revert the change commit (GitHub UI “Revert” or `git revert <sha>`), or re-run the previous workflow from **Actions → Deploy static site → Run workflow** on the last good commit.
3. Wait for the workflow to finish; confirm the previous status/change is back.
4. Record the rollback in `data/changes.md` with type `回滚`, the reason, verification, and status.
5. If the rollback itself fails, stop editing and use the last known-good artifact from the Actions run; do not hand-edit `dist/`.

## Verification record

| Date | Action | Commit / run | Result | Notes |
| --- | --- | --- | --- | --- |
| 2026-12-04 | First manual deploy | pending | pending | GitHub Pages project URL; custom domain DNS still pending |
| 2026-12-04 | First rollback drill | pending | pending | Revert the deploy commit and redeploy previous artifact |

## Stop conditions

- A secret or personal datum appears in the diff: stop, remove it, rotate if needed, and do not push.
- `status.json` needs a field outside the six-key allowlist: change the schema and build validator first; do not sneak it in.
- The update would take more than 30 minutes: cut the change to one status value or defer it.
- Pages deployment fails twice with the same error: stop, inspect the workflow log, and roll back to the last green commit.

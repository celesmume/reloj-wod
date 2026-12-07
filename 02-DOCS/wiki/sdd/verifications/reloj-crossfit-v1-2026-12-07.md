---
type: verification
title: Verification — reloj-crossfit-v1 — 2026-12-07
description: Evidence-backed verdict for Reloj CrossFit v1 (FTD lane) before the first commit.
tags: [sdd, verification, ftd]
timestamp: 2026-12-07T15:10:00Z
topic: sdd
slug: reloj-crossfit-v1
source_state: no commits yet (first commit of the repo; dirty working tree)
---

# Verification — reloj-crossfit-v1 — 2026-12-07

Lane: FTD. Criteria come from the feature document `02-DOCS/wiki/ftd/reloj-crossfit-v1.md` (no spec/plan by design).

## Gate (one fresh run after the last code edit)
- `npm test` → PASS (7 tests, 7 pass, 0 fail).
- `node --check` on web/app.js, web/core.js, tests/core.test.js → PASS.
- Browser run (headless Chrome via puppeteer, 844×390 and 1180×820) → PASS: Tabata work → rest «00:06 RONDA 1/8» → «¡TERMINADO!»; For Time +1 ×2 and TERMINAR → «TIEMPO FINAL 02:05 RONDAS 2»; no horizontal overflow; 0 JavaScript errors.
- Secret scan (grep for key/secret/password/token literals in web, tests, package.json) → PASS (no match). The scan was proven both ways: known-bad input matched (exit 0), known-good input did not (exit 1).
- `.gitignore` → local state (.rsc/backups, .rsc/memory, settings.local.json) excluded, confirmed with `git status --ignored`.

## Checklist (feature document)
- [x] Logic separated and tested — `npm test` 7/7.
- [x] 4 modes and settings render on phone and iPad landscape — screenshots.
- [x] Running clock: prestart, phases, rounds, end — browser run above.
- [x] Independent review (tier 1) — 6 findings, all fixed, re-run green.
- [x] Sound and wake lock on a real device — user confirmed; server log shows load from 192.168.1.33.

## Rollback plan
- First commit: nothing to roll back to. Later: `git revert <sha>`. No data, no migrations, no flags. Settings live only in each device's localStorage.

## Capas no ejecutadas
- **NO-APLICA** — build/types/lint: plain JavaScript with no build step, no TypeScript, no linter configured.
- **NO-APLICA** — dependency audit: no runtime dependencies.
- **SUSTITUIDA** — iOS Safari: the automated browser runs Chrome, not Safari. iOS behaviour depends on the user's manual check. Cannot detect Safari-only layout or audio bugs beyond what the user observed.
- **SUSTITUIDA** — fullscreen on a device: the user confirmed sound and wake lock, not fullscreen on its own.
- **SUSTITUIDA** — coverage: no coverage measured. The tests cover core.js. The UI in app.js is covered only by the browser run, which cannot detect regressions in paths it does not click (EMOM, AMRAP +1 round, pause/resume).

## Hallazgos descartados
- ninguno

## Verdict: PASS — with the substitutions listed above. Ready to commit.

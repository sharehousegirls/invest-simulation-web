# Development run record — 2026-12-18 (PR #61)

- Repository: https://github.com/sharehousegirls/invest-simulation-web
- Feature branch: `chatgpt/ci-run-full-npm-suite-20261218`
- Feature head SHA: `bed21e300e855a18b01cc8c06ca68a2b64eaba79`
- PR: [#61](https://github.com/sharehousegirls/invest-simulation-web/pull/61)
- Scope: invoke the repository's canonical `npm test` suite in the CI test job while retaining the independent Chromium desktop/tablet regression steps.
- Changed files: `.github/workflows/deploy.yml`, `ROADMAP.md`, `DEVELOPMENT_LOG.md`.
- Diff review: PASS — three intended files only; no application data, API keys, secrets, or permission changes.
- Branch comparison before merge: 5 commits ahead, 0 behind main.
- PR CI run [#204 / 50157194525](https://github.com/sharehousegirls/invest-simulation-web/actions/runs/50157194525): completed / success. The canonical `npm test` step, JavaScript syntax checks, Chromium installation, desktop/tablet viewport regression, saved-filter browser regression, universe policy, snapshots, candidate-exclusion audit, Current Simulation ledger/CSV/storage/handoff/market-data, Historical Backtest missing-return, source anomaly, and monthly coverage checks all passed. Deploy was correctly skipped for the pull_request event.
- Actual squash merge: `merged=true`; merge commit / main SHA: `0495f70511ca1bee17301059122c39c726664dde`.
- Remote feature branch remains preserved.
- Local `npm test`: NOT RUN (remote GitHub Actions execution only).
- Physical PC/tablet device testing: NOT RUN. Automated Chromium desktop/tablet viewport tests: PASS.
- Post-merge Pages workflow: run [#205 / 50188024809](https://github.com/sharehousegirls/invest-simulation-web/actions/runs/50188024809), event `push`, head SHA matches the merge commit. Rechecked on 2026-12-18: `completed / success`; test job `154863769708` SUCCESS and deploy job `154864108337` SUCCESS. Pages deployment is confirmed for main SHA `0495f70511ca1bee17301059122c39c726664dde`.
- Live site: https://sharehousegirls.github.io/invest-simulation-web/ — deployment confirmed by the successful main-push Pages workflow; this verifies publication, not physical-device behavior.
- Next priority after deployment verification: continue Phase 1 core completeness by auditing candidate inclusion/exclusion reason coverage across every strategy family. Keep point-in-time fundamentals/universe, historical delisted-stock coverage, Yahoo Finance redistribution rights, and the Korean monthly price gap blocked until supported by verifiable source data and permissions.

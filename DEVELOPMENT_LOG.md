# Development run log

## 2026-12-17 — GitHub Pages artifact visibility guard

- Repository: https://github.com/sharehousegirls/invest-simulation-web
- Baseline main SHA: `f588a72548d9ed49553a1a12588721df12ec504d`.
- Feature branch: `chatgpt/pages-artifact-visibility-guard`.
- Scope: make the Pages deployment job wait until the just-uploaded `github-pages` artifact is visible through the workflow-run artifact API before invoking `actions/deploy-pages@v4`.
- Evidence: main push workflow run [#184](https://github.com/sharehousegirls/invest-simulation-web/actions/runs/49869534703) completed on 2026-12-16. The test job passed, including the Historical Backtest calendar-continuity regression and desktop/tablet Chromium checks. The deploy job failed because `actions/deploy-pages@v4` received zero artifacts from the artifact metadata API immediately after `actions/upload-pages-artifact@v3` had successfully uploaded artifact ID `17032254074`.
- Change: add the minimal read-only `actions: read` token permission and a bounded 12-attempt / 5-second polling step. The deploy action runs only after the API confirms a non-expired `github-pages` artifact exists. No repository secrets, user data, market data, or application code are changed.
- Validation: the previous run's complete test job is PASS; previous deploy job is FAIL due to artifact metadata visibility. This branch's PR CI and a fresh main push deployment are pending; no deployment success is claimed.
- Physical PC/tablet device testing: NOT RUN. CI Chromium desktop/tablet viewport tests: PASS on the previous main push run.
- Next priority after deployment reliability: continue Phase 1 core completeness. Yahoo Finance redistribution permission remains BLOCKED; do not enable automatic Current Strategy Simulation market-price ingestion until licensed source permission is verified.

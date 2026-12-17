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

## 2026-12-17 — PR #53 배포 완료 재확인

- 저장소: https://github.com/sharehousegirls/invest-simulation-web
- 기준 main SHA: `17b4ff276265c40e6a463e30526dd59978e46db2`.
- 직전 기능 PR #53: `chatgpt/pages-artifact-visibility-guard`, head SHA `df1d81f291dfb88f86730b6c0ce77f04b9100c1e`.
- PR #53 실제 병합: `merged=true`, squash merge SHA `17b4ff276265c40e6a463e30526dd59978e46db2`. 원격 기능 브랜치는 보존.
- main push / Pages workflow #186, run `49903898661`: `completed / success` (2026-12-16 21:03 UTC). Test job SUCCESS, deploy job SUCCESS. `Wait for Pages artifact metadata` 및 `actions/deploy-pages@v4`가 모두 성공했다.
- CI Chromium 데스크톱/태블릿 뷰포트 검증: PR CI PASS. 물리 PC/태블릿 실기기 검증: NOT RUN.
- 배포 판정: main SHA `17b4ff276265c40e6a463e30526dd59978e46db2`에 대한 Pages workflow 성공으로 GitHub Pages 배포 완료를 확인했다. 라이브 사이트: https://sharehousegirls.github.io/invest-simulation-web/.
- 현재 open PR: 없음. 확인된 미해결 데이터 제약은 Yahoo Finance 가격 재배포 권한 증빙 부재, 한국 월간 가격의 2007-02 → 2009-04 25개월 공백 및 point-in-time 상장/상폐 유니버스 부재다. 권한이 확인되지 않은 자동 가격 입력이나 복구되지 않은 과거 데이터 생성은 하지 않는다.
- 다음 우선순위: 1단계 핵심 기능 중 point-in-time 유니버스 및 전체 전략별 후보 제외 사유의 실제 범위를 코드·테스트에서 다시 감사하고, 외부 데이터 권한이 필요한 부분은 BLOCKED로 유지한다. 2단계 통합·안정화 검증을 병행하되 신규 고도화는 보류한다.

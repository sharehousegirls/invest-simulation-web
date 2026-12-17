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

## 2026-12-17 — PR #55 실행 후보 스냅샷 무결성 검증

- 기준 main SHA: `bba06cbd0b64e0e83dab6dadbbc895e305cac3bc`.
- 기능 브랜치: `chatgpt/validate-candidate-snapshot-integrity`.
- 기능 범위: `js/run-snapshot.js`에서 선택 티커가 캡처된 후보 집합의 유일한 구성원인지, 제외 후보의 티커·사유가 유효하고 통과 후보와 겹치지 않는지, 후보 캡처 범위 선언이 실제 스냅샷 내용과 일치하는지 검증한다.
- 테스트: `tests/run-snapshot.mjs`에 선택 티커 누락/중복, 통과·제외 후보 중복, 후보 범위 선언 불일치 회귀 테스트를 추가했다.
- 최초 PR CI run #190 (`49988902328`)은 스냅샷 불변성 테스트가 원본 fixture를 변경한 뒤 재사용한 문제로 실패했다. 테스트가 fixture를 복원하도록 수정한 최신 head에서 재검증했다.
- PR #55 최신 head: `234f69e8fd8e110916f7cc6e186c73a3404464d9`.
- PR CI run #191 (`49989053416`): completed / success. 필수 테스트 31개 단계, 저장 필터·CSV, 유니버스 경계값, 실행 스냅샷, 후보 제외 감사, Current Simulation, Historical Backtest, 데이터 품질, Chromium 데스크톱·태블릿 뷰포트 회귀 모두 PASS.
- PR #55 실제 Squash Merge: `merged=true`; merge commit / main SHA `bba06cbd0b64e0e83dab6dadbbc895e305cac3bc`.
- 기능 브랜치 `chatgpt/validate-candidate-snapshot-integrity`는 원격에 보존했다.
- main push / Pages workflow #192, run `49989265424`: completed / success. test job SUCCESS, deploy job SUCCESS. Pages artifact metadata 확인 및 `actions/deploy-pages@v4` 모두 SUCCESS.
- 물리 PC/태블릿 실기기 검증: NOT RUN. CI Chromium 데스크톱/태블릿 뷰포트 검증: PASS. 로컬 Node 테스트: NOT RUN (저장소 checkout 없는 실행 환경).
- 변경 파일은 `js/run-snapshot.js`, `tests/run-snapshot.mjs` 두 개뿐이며 API 키·시크릿·설정·사용자 데이터는 변경하지 않았다.
- 남은 핵심 과제: point-in-time 상장/상폐 유니버스 데이터, 전체 전략별 후보 제외 사유의 실제 범위, Yahoo Finance 가격 재배포 권한, 한국 월간 가격의 2007-02 → 2009-04 25개월 공백. 데이터 원본·권한이 확인되지 않은 과거 관측치 생성이나 자동 가격 재배포는 하지 않는다.
- 다음 우선순위: 1단계 핵심 기능의 point-in-time 유니버스와 전체 전략 후보 감사 범위를 계속 확인한다. 데이터 권한 blocker는 BLOCKED로 유지하고 2단계 통합·안정화 검증을 병행한다.


## 2026-12-17 — Minimum market-cap filter rejects missing values

- Baseline main SHA: `d15d72baf32b1c28fa38e7ec59a8fef5235f0e03`.
- Feature branch: `chatgpt/reject-missing-market-cap`.
- Scope: make a positive minimum market-cap threshold fail closed when the point-in-time market-cap observation is missing or invalid.
- Implementation: `bigEnough()` now requires a finite market-cap value at or above `D.MINCAP` whenever the threshold is positive. Candidate exclusion audit distinguishes `market-cap-missing-or-invalid` from `below-minimum-market-cap`.
- Tests: add regression coverage for missing cap, below-threshold cap, and reason-code distinction in `tests/candidate-exclusion-audit.mjs`.
- Local tests: NOT RUN (no local repository checkout in this run environment). PR CI is required before merge. Physical PC/tablet testing: NOT RUN; Chromium viewport regression remains the automated UI gate.
- No user data, stored filters, market-data files, secrets, API keys, or workflow settings are modified.
- Limitation: this does not create point-in-time market-cap history or delisted-stock universe coverage.
- PR: [#57](https://github.com/sharehousegirls/invest-simulation-web/pull/57).
- Feature head SHA: `7106327018f096816b42a816370ff3df1fb8b447`.
- PR CI run [50048411274](https://github.com/sharehousegirls/invest-simulation-web/actions/runs/50048411274): completed/success. All required Node/Python regressions, candidate exclusion audit, saved-filter/CSV, universe, execution snapshot, Current Simulation, Historical Backtest, data-quality checks, and Chromium desktop/tablet viewport tests PASS.
- Squash merge: `merged=true`; merge SHA / main SHA `b48d981e97e117bbb56afccd70889f97539a4bdf`.
- Feature branch `chatgpt/reject-missing-market-cap` remains on remote.
- Main push / Pages workflow [50048829243](https://github.com/sharehousegirls/invest-simulation-web/actions/runs/50048829243): completed/success; test and deploy jobs PASS, including `actions/deploy-pages@v4`. Pages artifact verified.
- Local full test suite and physical PC/tablet device testing: NOT RUN. Automated Chromium desktop/tablet viewport tests: PASS.
- The change does not add point-in-time market-cap history or delisted-stock universe coverage.


## 2026-12-17 — Effective strategy parameter snapshots

- Repository: https://github.com/sharehousegirls/invest-simulation-web
- Baseline main SHA: `c687e19e85a4a767b16cee171d81ddcf42ed4766`.
- Feature branch: `chatgpt/effective-strategy-parameter-snapshots-20261217`.
- Scope: persist the effective, normalized strategy parameters used by the Historical Backtest builder, rather than only raw UI overrides.
- Implementation: custom multifactor runs return their effective configuration; ordinary allocation/factor strategies return parameters after defaults and input normalization. Snapshot serialization copies that object so later UI edits cannot alter the captured run.
- Regression: snapshot serialization asserts nested strategy parameters are preserved.
- Local test suite and physical PC/tablet testing: NOT RUN in this environment; PR CI is the required gate.
- No market data, user storage keys, API credentials, secrets, workflow settings, or live-trading functionality changed.
- Limitation: this improves run reproducibility metadata only; it does not resolve point-in-time fundamentals, delisted-stock coverage, or Yahoo price redistribution rights.


## 2026-12-18 — PR #59 effective strategy snapshot merge and Pages deployment
- Repository: https://github.com/sharehousegirls/invest-simulation-web
- Baseline main SHA: `58020c01a559b0f7613aaec681563851994c3528`.
- Feature branch: `chatgpt/effective-strategy-parameter-snapshots-20261217`; PR #59: https://github.com/sharehousegirls/invest-simulation-web/pull/59.
- Feature head SHA: `c14106b5586b0bc486280325de201520a6f7c45c`.
- Scope: persist the effective, normalized strategy parameters used by Historical Backtest runs in immutable execution snapshots.
- Diff review: PASS — four files only (`js/app.js`, `tests/run-snapshot.mjs`, `ROADMAP.md`, `DEVELOPMENT_LOG.md`); no secrets, API keys, settings, user-storage keys, market-data files, or real-trading functionality changed.
- PR CI run [50082187972](https://github.com/sharehousegirls/invest-simulation-web/actions/runs/50082187972): completed/success. Test job completed with all 35 steps successful, including data pipeline, saved-filter/CSV, universe policy, execution snapshots, candidate exclusion, Current Simulation, Historical Backtest, data-quality, and Chromium desktop/tablet viewport regressions. PR deploy job was correctly skipped.
- Actual Squash Merge: `merged=true`; merge commit / new main SHA: `58020c01a559b0f7613aaec681563851994c3528`. Remote feature branch retained.
- Main push / GitHub Pages workflow [50120391571](https://github.com/sharehousegirls/invest-simulation-web/actions/runs/50120391571): completed/success. Test job 35/35 steps PASS; deploy job 13/13 steps PASS, including Pages artifact metadata verification and `actions/deploy-pages@v4` SUCCESS. GitHub Pages deployment for this main SHA is confirmed.
- Automated Chromium desktop/tablet viewport tests: PASS. Physical PC/tablet device testing and local full test suite: NOT RUN in this execution environment.
- Remaining blockers: point-in-time fundamentals and historical/delisted-stock universe coverage; Yahoo Finance redistribution permission; Korean monthly price history gap (2007-02 to 2009-04). No unsupported historical values or unlicensed automated price redistribution are introduced.
- Next priority: audit and extend candidate inclusion/exclusion reason capture across every strategy family (current full candidate audit is concentrated in the custom/multifactor path); keep data-rights and point-in-time universe gaps BLOCKED pending verifiable sources.


## 2026-12-18 — CI canonical full-suite coverage
- Repository: https://github.com/sharehousegirls/invest-simulation-web
- Feature branch: `chatgpt/ci-run-full-npm-suite-20261218`.
- Scope: make the PR/main test job invoke `npm test` as the canonical Node + Python suite, avoiding omissions when `package.json` adds a test that the workflow does not explicitly list. Existing Playwright Chromium desktop/tablet browser checks remain separate.
- Changes: `.github/workflows/deploy.yml`, `ROADMAP.md`, `DEVELOPMENT_LOG.md` only.
- Safety: no application code, market data, user data, API keys, secrets, or workflow permissions changed.
- PR: [#61](https://github.com/sharehousegirls/invest-simulation-web/pull/61); initial feature head `75147089b6d66e1a719f6f932e82a082c2717c15`.
- Initial PR CI lookup: no run surfaced yet; this is pending, not PASS or FAIL. Recheck the latest PR head before merge. Local suite NOT RUN; physical PC/tablet NOT RUN.

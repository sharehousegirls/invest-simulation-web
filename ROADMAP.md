# 개발 로드맵

다른 투자 서비스에서 검증된 기능을 참고해 하나씩 추가한다. 위에서부터 차례로 진행하고, 끝난 항목은 "완료"로 옮긴다.
작업 방식: 기능 브랜치 → 테스트(`npm test`) → 화면 확인 → PR → main 병합. 병합 전 `release/vYYYYMMDD` 브랜치로 직전 버전 보관.

## 참고 서비스

| 서비스 | 참고할 점 |
|---|---|
| Portfolio Visualizer | 백테스트 결과 표현(낙폭, 롤링 수익률, 적립식), 몬테카를로, 자산배분 최적화 |
| 젠포트 · 퀀터스 (국내) | 점수·등수 기반 필터, 매수/매도 조건 분리, 손절·익절, 전략 공유 |
| Seeking Alpha | 섹터 대비 팩터 등급(가치·성장·수익성·모멘텀), 종목별 점수 추이 |
| Stock Rover · Portfolio123 | 0~100 백분위 팩터 점수, 가중 순위 시스템, 스크리너 라이브러리 |
| Finviz | 다양한 스크리너 필터, 업종 히트맵 |

## 다음 할 일 (우선순위 순)

1. **전략 공유 링크** — 설정을 주소(#)에 담아 링크로 공유, 열면 같은 결과 (젠포트 전략 공유)
2. **롤링 수익률** — 아무 때나 3년·5년 투자했을 때 수익률 분포, 벤치마크 대비 승률 (Portfolio Visualizer)
3. **업종 분류 데이터** — 미국: SEC SIC 코드, 한국: DART 기업개황 업종 → 업종 필터·업종 내 비교 (Finviz, Seeking Alpha)
4. **유동성 필터** — 거래대금 하위 종목 제외 (실제로 살 수 없는 종목 걸러내기)
5. **매도 조건** — 손절(-x%)·익절(+x%)·점수 하락 시 매도 (젠포트 매도 조건)
6. **종목 상세 패널** — 점수판에서 종목을 누르면 주가·점수 추이 (Seeking Alpha)
7. **몬테카를로 시뮬레이션** — 과거 수익률을 섞어 미래 범위 추정 (Portfolio Visualizer)
11. **시장 온도계** — 버핏 지수(시가총액/GDP), CAPE·초과 CAPE 수익률(실러), 금리 데이터 필요 (FRED 등)
12. **거래량·거래대금 수집** — 유동성 필터(4번)에 필요
9. **자산배분 최적화** — 최대 샤프·최소 변동성 비중 계산 (Portfolio Visualizer)
10. **상장폐지 종목 포함** — 생존 편향 줄이기 (한국: DART 고유번호 목록의 과거 상장 종목 조사)

## 후보 (거물 투자자 지표, 데이터 확보 시)
- 베니시 M-스코어(분식 위험): 매출채권·감가상각 등 추가 수집 필요
- 모한람 G-스코어(성장주 재무): 연구개발비·설비투자 필요
- 오쇼너시 가치 종합(VC2): EV/EBITDA 필요(감가상각 추가)

## 성능
- 미국 전 종목 재무 필드가 각 2~3MB라 점수 기능이 무거움 → 재무값은 바뀐 달만 저장하는 압축 형식, 필요한 해만 받기 검토

## 만들 수 없는 것 (무료 데이터 없음)
- 기관·외국인 수급 점수, 애널리스트 추정치 변화(EPS Revisions)

## 완료
- 자산배분·팩터·기술지표·직접 조립 전략, 강건성 점검(backtest-expert)
- 미국 S&P 500 → 전 종목(시총 3억 달러 이상), 한국 코스피·코스닥 전 종목, OpenDART·SEC 재무
- 종목 점수 6종 + 점수 조합(멀티팩터) 전략 + 종목 점수판 (Seeking Alpha, Stock Rover, 젠포트)
- 유명 투자자 지표: PEG(린치), PSR(피셔), 그레이엄 비율, 이익수익률·자본수익률(그린블랫), GP/A(노비마크스), F-스코어(피오트로스키), Z-스코어(알트만), RS 레이팅(오닐), 트렌드 템플릿(미너비니), 주주수익률(페이버) — 점수·스크리너·전략 6종
- 거물 투자자 지표 2차: PEGY(린치), 넷넷·방어적 투자자 조건(그레이엄), 버핏식 체크리스트, 인수자 배수(칼라일), 발생액(슬론), 52주 신고가(조지·황), 배당 연속 증가, 유동비율·PCR — 전략 10종(넷넷, 방어적 투자자, 버핏식 우량주, 슈퍼밸류·신마법공식(강환국 근사), 배당 성장, 인수자 배수, 52주 신고가, GTAA 5(파버), 리스크 패리티(달리오식))
- 질문으로 전략 만들기(종목 고르기·자산배분·업종 투자), 업종 투자 전략, 매매 내역 요약
- 종목 필터 바: 점수 7종·업종·업종 모멘텀·1개월 수익률·이동평균 대비·3년 가격대 위치·계절성·배당수익률·배당성향·베타·시가총액, 내 필터 저장 (국내 서비스 필터 구성 참고, 계산식은 자체 정의)
- 적립식 투자, 낙폭 차트, 리밸런싱 매매 내역, 유명 전략 불러오기 (Portfolio Visualizer, 젠포트)

## 핵심 요구사항 추적 (2026-12-13)

### 이번 작업
- [x] 멀티팩터 기본 전략에서 필터 통과 종목 전체를 편입하도록 변경(상위 N 및 30개 제한 제거)
- [x] 기본 멀티팩터 UI에서 보유 종목 수 선택 제거
- [x] 전체 후보 가중치 계산과 0·1·29·30·31·50·100·500·501개 경계 테스트 추가
- [ ] CI 결과 확인 및 PR 검토/병합

### 남은 핵심 요구사항
- [ ] 전체 필터 조건과 후보 티커 목록의 실행 시점 스냅샷 및 재현성
- [ ] 잘못된 티커·가격/재무 결측의 종목별 제외 사유 보고
- [ ] 대규모 유니버스 배치 처리 및 성능 측정
- [ ] Current Strategy Simulation(현재 시점부터 미래 성과 추적)
- [ ] 상장폐지·시점별 유니버스 데이터 한계와 생존편향 안내 강화
- [ ] 투자자별 전략 연구, 데이터 품질·접근성·PC/태블릿 UI 검증

현재 작업 브랜치: `chatgpt/all-passing-multifactor-universe`
PR: https://github.com/sharehousegirls/invest-simulation-web/pull/22
테스트: PR CI에서 실행 대기. 이 실행 환경에서 로컬 Node 테스트 및 실제 브라우저 검증은 수행하지 않음.


## PR #18-1 재구현 기록 (2026-12-13)
- 브랜치: `chatgpt/company-discovery-rebuild`
- 범위: 독립 기업 발굴 화면, 기업 검색·업종/점수 필터·정렬, 재무 상세 및 최대 3개 기업 비교, 선택 기업의 기존 백테스트 유니버스 전달.
- PR: #23 — https://github.com/sharehousegirls/invest-simulation-web/pull/23
- 검증: 순수 검색·정렬 로직 테스트 추가. GitHub Actions 및 브라우저 검증 결과는 PR 체크 확인 후 기록.


## PR #19-1 저장 필터 재구현 기록 (2026-12-13)
- 브랜치: `chatgpt/saved-filter-rebuild`
- 범위: 저장 필터 이름 중복 방지, 선택 해제 상태, 저장·불러오기·삭제·CSV 내보내기 회귀 검증.
- 대체 대상: 기존 PR #19.
- 테스트: 저장소 단위 테스트와 브라우저 통합 테스트를 CI에 포함.


## 실행 시점 필터·후보 스냅샷 (2026-12-13)
- 브랜치: `chatgpt/execution-filter-snapshots`
- 멀티팩터 전략의 각 리밸런싱 시점에 필터 통과 전체 후보 티커·점수와 실제 편입 티커를 기록한다.
- 실행 당시 시장, 데이터 기준일, 월간 빈도, 기간, 전략 설정, 유니버스, 저장 필터 조건, 비용, 벤치마크를 버전형 스냅샷으로 보존한다.
- 스냅샷은 별도 localStorage 키 `qlab-last-run-snapshot`에 저장하며 기존 사용자 설정·저장 필터 키는 변경하지 않는다.
- 범위: 현재 구현은 멀티팩터 전략의 전체 필터 후보를 리밸런싱별로 기록한다. 다른 전략의 전체 후보 집합 기록은 미완료.
- 테스트: `tests/run-snapshot.mjs` 추가. PR CI에서 실행 결과를 확인한다.


## 실행 스냅샷 보강 (2026-12-13)
- 기능 브랜치: `chatgpt/all-strategy-allocation-snapshots`
- 범위: 멀티팩터 외 전략도 실제 리밸런싱 시점의 편입 티커·비중을 별도 `allocationSnapshots`로 기록. 기존 멀티팩터 전체 후보 `rebalanceSnapshots`는 그대로 유지하며, 다른 전략의 전체 필터 후보를 수집했다고 과장하지 않는다.
- 검증: 스냅샷 비중의 음수·비유한 값·합계 100% 초과를 거부하도록 회귀 테스트 추가. PR CI에서 전체 `npm test` 및 브라우저 테스트 결과 확인 예정.
- 상태: 구현 후 PR/CI 검증 대기. PC/태블릿 실기기 검증은 이 실행에서 수행하지 않음.
- 다음 우선순위: 전체 전략 후보의 제외 사유 기록 → Current Strategy Simulation → 시점별 유니버스/생존편향 안내.


## 전체 후보 제외 사유 감사 (2026-12-13)
- 기능 브랜치: `chatgpt/candidate-exclusion-audit`
- 범위: 멀티팩터 전략의 각 리밸런싱 시점에 전체 유니버스를 검사하고, 통과 후보와 제외 후보의 티커별 최초 제외 사유를 실행 스냅샷에 기록한다.
- 사유 코드: 가격 결측/무효, 팩터 점수 미생성, 선택 유니버스 밖, 시가총액 기준, 시가총액 백분위, 팩터 최소점수 미달/결측, 종합점수 미생성, 사용자 필터 미달.
- 이 감사는 현재 로드된 데이터셋 내 제외 근거이며 point-in-time 유니버스·공시 데이터의 확보를 의미하지 않는다.
- 기존 저장 키와 기존 스냅샷 필드는 유지하고 `excludedCandidates`를 추가한다.
- CI 및 브라우저 검증 결과는 PR에서 확인 후 기록한다.


## Current Strategy Simulation — 기반 원장 구현 (2026-12-14)
- 브랜치: `chatgpt/current-simulation-ledger`
- 구현: `js/current-simulation.js`에 월간 forward-only 가상 포트폴리오 원장 추가. 초기 자본·티커별 목표 비중·현금 잔액·보유 수량·월별 평가액/수익률·수수료를 버전형 스냅샷으로 기록.
- 월별 다음 달 데이터만 순차 반영하며 가격 결측 시 상태를 변경하지 않고 해당 티커를 명시한 오류를 반환한다. 스냅샷 불변성과 JSON 복원을 지원.
- 재조정은 명시적 가격과 목표 비중이 주어졌을 때만 수행하며 거래대금 기준 비용을 반영.
- 테스트: `tests/current-simulation.mjs`; npm test 및 GitHub Actions에 등록.
- 범위 한계: 이번 PR은 전략 함수와 연결된 UI/자동 월별 스케줄러가 아니라 가상 포트폴리오 원장 엔진이다. 데이터 제공·실행 시점 확보 및 화면 통합은 후속 작업.


## Current Strategy Simulation — 사용자 화면 초안 (2026-12-14)
- 브랜치: `chatgpt/current-simulation-ui`
- 페이지: `current-simulation.html`; 컨트롤러: `js/current-simulation-ui.js`
- 원장 엔진을 이용해 초기 자본·월간 가격·목표 비중을 입력하고 월별 상태를 전진 기록하는 화면을 추가한다.
- JSON 스냅샷 복원/저장 및 성과 CSV 내보내기를 제공한다.
- 데이터는 사용자가 직접 입력한다. 자동 시세 수집·자동 월별 실행·전략 함수 연결은 포함하지 않으며, 출처와 기준일 검증은 사용자 책임임을 화면에 표시한다.
- UI 컨트롤러 구문 검사를 npm test 및 Actions에 포함하고, Pages 배포 산출물에 새 페이지를 포함한다.
- PR: #31 — https://github.com/sharehousegirls/invest-simulation-web/pull/31
- PR #31: 실제 Squash Merge 완료 — merge SHA `684ab082990d01b9279f7d8c138d799dcfe2f822`.
- PR #31의 병합 후 Pages 배포는 후속 main push Workflow에서 성공 확인됨. 이 항목은 과거 상태 기록이며 현재 미완료 작업으로 취급하지 않는다.


## Current Simulation 스냅샷 구조 검증 강화 (2026-12-15)
- 기준 main SHA: cfb2be8c713b4d946f6b4808645fca4b4be7603d
- 기능 브랜치: `chatgpt/current-simulation-snapshot-validation`
- 목적: 브라우저 저장/JSON에서 복원하는 스냅샷의 메타데이터, 현금·평가액·수수료, 목표 비중, 보유 수량, 월별 이력 연속성 및 최종 요약 일치 여부를 검증한다.
- 잘못된 값은 자동 보정하거나 0으로 치환하지 않고 복원을 거부한다.
- 리밸런싱 수수료를 반영한 순자산 기준으로 목표 보유액을 계산하고, 이분 탐색으로 거래 수수료 방정식을 안정적으로 풀이한다.
- 차입/마진 모델이 없는 현재 시뮬레이션에서는 리밸런싱 및 스냅샷 복원 시 음수 현금을 거부한다.
- 테스트: 전액 투자, 수수료 0, 반복 리밸런싱, 음수 현금 스냅샷 거부, 음수 보유 수량, 월별 이력 누락, 최종 평가액 불일치를 검증한다.
- 범위 한계: point-in-time 데이터, 자동 가격 공급, 전략 엔진 연동은 구현하지 않는다.
- PR #35: https://github.com/sharehousegirls/invest-simulation-web/pull/35
- CI 보강: GitHub Actions에 Python 3.12 + pandas 설치 및 `tests/test_fetch.py` 실행을 추가해 기존 npm test 스크립트에서 빠져 있던 데이터 파이프라인 회귀 검증을 포함한다.
- PR #35 최신 head `b4a091b3da78391bcb7438fb3e1079fdb49a4358`의 Workflow Run #114 (`49451183530`): test job SUCCESS. Python 데이터 파이프라인, Node 로직/스냅샷/저장/CSV 테스트, Chromium 설치, desktop/tablet 브라우저 회귀 모두 PASS. PR 이벤트이므로 deploy job은 정상적으로 SKIPPED.
- 기준 main SHA `cfb2be8c713b4d946f6b4808645fca4b4be7603d`; PR mergeable=true, behind=0 확인. 로컬 테스트 NOT RUN, 실제 물리 PC/태블릿 실기기 검증 NOT RUN.
- PR #35 병합 전 상태: CI와 변경 파일 검토 완료. 병합 후 main SHA 및 Pages 배포 workflow를 별도 확인한다.
- 다음 우선순위: 전략 엔진 결과를 Current Simulation 초기 목표 비중으로 전달하는 인터페이스와 데이터 출처 메타데이터.


## Current Simulation 전략 연결 (2026-12-15)
- 기능 브랜치: `chatgpt/current-simulation-strategy-handoff`
- 과거 백테스트의 최종 포트폴리오 비중을 Current Simulation 시작 입력으로 전달한다.
- 전략명, 시장, 가격 출처/갱신일, 가격 기준 월, 전체 보유 비중 및 해당 월말 가격을 전달한다.
- 보유 종목 가격이 하나라도 결측/무효이면 부분 전달하지 않고 전체 전달을 거부한다.
- Current Simulation 화면에서 사용자가 명시적으로 불러온 뒤 시작하며 기존 저장 시뮬레이션과 사용자 설정을 덮어쓰지 않는다.
- 원장 JSON에 시장·출처·기준일 메타데이터를 보존한다. 가격 자동 갱신과 자동 월별 진행은 범위 밖이다.
- 회귀 테스트: payload 유효성, 결측 가격, 비중 상한, 저장/복원, 원장 데이터 출처 검증.
- PR/CI/배포 결과는 검증 후 기록한다.


## Historical Backtest 결측 수익률 차단 (2026-12-15)
- 기준 main SHA: 670beb92335c4cd8c7a5606462aa1ffbf9c93cc7
- 기능 브랜치: `chatgpt/backtest-missing-return-guard`
- 범위: 보유 중인 종목의 다음 월간 수익률이 결측·비유한 값이거나 -100% 미만이면 백테스트를 중단하고 티커와 월을 포함한 오류를 반환한다.
- 실제 숫자 0% 수익률과 결측 수익률을 구분하며, 포트폴리오에 편입되지 않은 종목의 결측은 해당 실행에 영향을 주지 않는다.
- 회귀 테스트: 숫자 0, -100%, 결측 배열 원소, 짧은 배열, -100% 미만, 미보유 종목 결측, 다종목 중 일부 결측을 검증한다.
- 테스트 실행: GitHub Actions에서 최신 PR head 기준 전체 테스트를 확인한다. 로컬 실행 결과는 별도 확인 전까지 NOT RUN.
- 남은 데이터 품질 위험: `js/data.js`의 `finish()`는 비정상 월간 가격 변동을 0% 수익률로 치환하고 가격 시계열을 재작성한다. 이 동작은 이번 변경 범위에서 수정하지 않았으며 별도 데이터 품질 작업으로 남긴다.
- PR/CI/병합/배포 결과는 검증 후 기록한다.
- 다음 우선순위: 데이터 로더의 비정상 가격 처리 및 현금·무위험 수익률 결측의 명시적 구분.


## 원본 가격 보존 및 비정상 월간 수익률 감사 (2026-12-15)
- 기준 main SHA: f77efcc1ba1b3b71fa8e5d82070b4ee79783efc2
- 기능 브랜치: `chatgpt/preserve-source-prices-and-audit-anomalies`
- 범위: `js/data.js`의 `finish()`에서 비정상 월간 수익률을 0으로 치환하거나 가격 시계열을 재작성하던 동작 제거.
- 원본 가격은 `D.P_RAW`에 보존한다. 분석용 `D.P`에서는 이상 가격을 NaN으로 제외하고, `D.R`에서는 해당 월과 이상 가격을 기준으로 계산하는 전후 수익률을 NaN으로 처리한다. 월간 수익률이 +300% 초과 또는 -95% 미만이면 0%로 보정하지 않고 검증 대상으로 기록한다.
- `D.BADPX`에 티커, 월 인덱스/기준월, 전월 가격, 관측 가격, 관측 수익률, 사유 코드를 기록한다. 실제 0% 수익률은 0으로 유지한다.
- 테스트: `tests/data-quality-anomalies.mjs`에서 원본 가격 불변성, 이상 상승/하락, 실제 0% 수익률, 감사 레코드 및 정상 데이터의 빈 감사 목록을 검증한다.
- npm test 및 `.github/workflows/deploy.yml` PR CI에 신규 회귀 테스트를 등록한다.
- PR/CI/병합/배포 상태는 검증 후 갱신한다. 이 기능은 이상 가격을 자동 정정하지 않고 검토 대상으로 표시한다.
- 다음 우선순위: 현금/무위험 수익률 결측을 실제 0%와 구분하고 샤프지수 계산에서 데이터 부족을 표시한다.


## 현금·무위험 수익률 결측과 샤프지수 검증 (2026-12-15)
- 기준 main SHA: 180409f1250a981736b7f49893efba8a272d85bd
- 기능 브랜치: `chatgpt/sharpe-risk-free-data-completeness`
- 범위: `js/engine.js`의 `stats()`에서 현금/무위험 수익률 배열이 없거나 특정 월 값이 결측·비유한·-100% 미만이면 0으로 대체하지 않고 샤프지수를 `null`로 반환한다.
- 모든 월의 무위험 수익률이 유효할 때만 평균 월간 무위험 수익률로 샤프지수를 계산하고, 결측 월 인덱스를 `missingRiskFreeMonths`로 제공한다.
- 성과표는 샤프지수 데이터가 불완전하면 '데이터 부족'으로 표시하고, 결측 값을 0으로 간주해 우수 전략 강조/정렬하지 않는다.
- 회귀 테스트: 실제 0% 무위험 수익률, 유효한 양수 수익률, 일부 월 결측, -100% 미만 무효 수익률을 검증한다.
- 변경 파일: `js/engine.js`, `js/app.js`, `tests/backtest-missing-return.mjs`, `ROADMAP.md`.
- 테스트: GitHub Actions 최신 PR head 기준 전체 테스트·Chromium 회귀를 수행한다. 로컬 실행은 NOT RUN.
- PR/CI/병합/배포 SHA와 결과는 확인 후 이 항목에 추가한다.
- 이전 PR #38 main push Workflow #133 (run ID 49535818623): test 및 deploy job 모두 SUCCESS, `actions/deploy-pages@v4` 완료.
- 다음 우선순위: 한국 현금 자산 수익률의 데이터 정의 및 실제 출처/기준일 확인, 미국·한국 가격/재무 데이터 메타데이터와 point-in-time 한계 점검.


## 시장별 무위험 수익률 데이터 계약 (2026-12-16)
- 기능 브랜치: `chatgpt/explicit-risk-free-data-contract`
- 목적: SHY(단기 국채 ETF) 또는 CASH(가정상 0%)를 출처가 확인된 무위험 수익률 시계열처럼 자동 사용하지 않는다.
- 샤프지수는 시장 메타데이터에 `risk_free_return`의 status=available, frequency=monthly, source, ticker가 명시된 경우에만 계산한다. 그 외에는 null 및 데이터 부족 사유를 반환한다.
- 테스트: 문서화된 월간 시계열의 0%, 양수, 결측, 무효값과 출처가 선언되지 않은 SHY 대용치 거부를 검증한다.
- 기존 미국 SHY 및 한국 CASH 시계열의 경제적 의미는 변경하지 않는다. 실제 무위험 수익률 데이터가 확보되기 전까지 샤프지수는 계산 불가로 표시한다.
- 날짜 배열의 한국 2007-02 → 2009-04 누락 구간은 별도 시계열 연속성 작업으로 남긴다.
- PR/CI/병합/배포 결과는 검증 후 추가한다.


## 월간 시계열 달력 공백 차단 (2026-12-16)
- 기준 main SHA: `45bea156b926019ee1dc834169bb2c26e71e0b7d`
- 기능 브랜치: `chatgpt/reject-backtests-across-calendar-gaps`
- 확인된 데이터 결함: 한국 가격 데이터의 날짜 배열이 `2007-02` 다음 `2009-04`로 이어져 25개 달력 월이 빠져 있다. 이 배열을 그대로 월간 관측치로 취급하면 26개월 변동이 한 달 수익률처럼 계산될 수 있다.
- 수정: Historical Backtest가 실행 구간 내 연속된 달력 월을 요구하도록 한다. 누락·중복·역순·잘못된 날짜가 있는 구간은 명시적 오류로 거부한다. 누락 구간 이전 또는 이후의 연속된 구간은 계속 사용할 수 있다.
- 테스트: 누락 구간 통과 거부, 양쪽 연속 구간 허용, 중복 월 및 잘못된 월 번호 거부. 신규 테스트 `tests/backtest-calendar-continuity.mjs`를 `npm test`에 등록.
- 데이터 한계: 원본 가격 및 날짜를 임의 보간하거나 생성하지 않는다. 누락 월을 복구하려면 공급원에서 실제 관측을 확보하고 전체 가격·재무 배열의 인덱스 정렬을 함께 재구성해야 한다.
- PR/CI/병합/배포 결과는 검증 후 기록한다.


## PR #40·#41 병합 및 배포 검증 기록 (2026-12-16)
- PR #40: `chatgpt/explicit-risk-free-data-contract`, head `57d6d325eb47997a2c2f7da8e1d02984a3aec549`, CI Workflow #137 / run `49646615269` PASS, squash merge SHA `45bea156b926019ee1dc834169bb2c26e71e0b7d`.
- PR #41: `chatgpt/reject-backtests-across-calendar-gaps`, head `0873e7586f21d0fd9a4389914d02e9e8ae6153f6`, CI Workflow #140 / run `49679819003` PASS (데이터 파이프라인, 전체 로직/스냅샷/CSV 회귀, Chromium, PC·태블릿 브라우저 회귀 포함), squash merge SHA `e224abf2d7f74a9a5b493d9ce4bc9efcfe51a960`.
- 두 기능 브랜치는 원격에 보존한다. PR #40의 main push Workflow #138은 cancelled였으므로 배포 성공으로 간주하지 않는다.
- 최신 main SHA `e224abf2d7f74a9a5b493d9ce4bc9efcfe51a960` 대상 Workflow #141 / run `49679979186`: test job PASS. deploy job은 첫 시도에서 업로드 아티팩트 메타데이터 0건 오류, 동일 run의 job 재실행에서는 `github-pages` 이름 아티팩트 2건 중복 오류로 FAIL.
- 실패 원인: 실패한 deploy job만 같은 workflow run에서 재실행하면 첫 시도의 아티팩트가 남아 중복된다. 이 run의 deploy job은 추가 재실행하지 않는다. 새 workflow run에서 새 아티팩트 1개를 생성해 재검증한다.
- 현재 배포 상태: NOT DEPLOYED / 배포 성공 확인 전. Pages 사이트 업데이트를 주장하지 않는다.
- 다음 우선순위: 새 main push workflow의 단일 Pages 아티팩트 업로드 및 `actions/deploy-pages@v4` 성공 확인. 그 다음 한국 가격 날짜 공백의 원본 데이터 복구 가능성과 가격·재무 배열 정렬을 조사한다.


## Pages 배포 재검증 및 PR #42 기록 (2026-12-16)
- PR #42: `chatgpt/record-pr40-pr41-validation-and-pages-retry`, head `474d9debec3596f2cf01106baee62f355f21a151`, CI Workflow #142 / run `49680422075` PASS, 문서 전용 변경, squash merge SHA `0a489190560a1890d044e9cd08ee3320e6f09a7a`.
- PR #42의 원격 기능 브랜치는 보존한다.
- PR #42 병합 커밋 SHA `0a489190560a1890d044e9cd08ee3320e6f09a7a` 대상 main push Workflow #143 / run `49680605241`: test job SUCCESS, deploy job SUCCESS, `actions/deploy-pages@v4` SUCCESS.
- Pages 아티팩트 업로드 및 배포가 동일한 새 workflow run에서 성공했다. 앞선 Workflow #141의 아티팩트 중복 오류는 새 run으로 우회되어 해결됐다.
- 배포 상태: DEPLOYED. GitHub Pages 라이브 사이트에 main SHA `0a489190560a1890d044e9cd08ee3320e6f09a7a`의 산출물 배포 완료.
- 다음 우선순위: 한국 월간 가격 데이터의 실제 누락 구간 복구 가능성을 조사하고, 원본 공급원·기준일·갱신일·배열 정렬을 확인한다. 그 후 Current Strategy Simulation의 실제 가격 데이터 연결과 1단계 미완료 항목을 계속 진행한다.


## 한국 가격 데이터 공백의 원본 복구 가능성 조사 (2026-12-16)
- 조사 기준 main SHA: `5e618b1a0661c59bd1a5eb94a59a363f344ea9ca`.
- 대상 데이터: `data/kr/meta.json`의 월간 날짜 배열은 `2007-02` 다음 관측이 `2009-04`이며, 가격 출처 메타데이터는 Yahoo Finance로 표시된다. 현재 날짜 배열에는 이 사이 25개 달력 월이 없다.
- KRX OPEN API 공식 서비스 목록은 제공 대상 기간을 2010년 이후로 명시하고, 주식 일별매매정보도 2010-01-04부터 제공한다고 안내한다. 따라서 해당 API만으로 2007~2009 누락 구간을 복구할 수 없다.
- KRX Data Marketplace에는 개별종목 및 월/연도별 시세 조회 메뉴가 존재하지만, KRX 데이터 구입안내는 데이터 상품 구매 후 심사를 거쳐 제공한다고 명시한다. 현재 저장소에는 해당 데이터 상품에 대한 구매·이용·재배포 권한 증거가 없으므로 데이터를 내려받아 포함하거나 재배포하지 않는다.
- 결론: 이번 실행에서는 원본 관측치와 재배포 권한이 모두 확인되지 않아 누락 월을 복원하지 않는다. 기존 PR #41의 달력 연속성 검증이 해당 구간의 과거 백테스트를 차단하는 현재 동작을 유지한다. 가격을 보간하거나 가상값으로 채우지 않는다.
- 출처: KRX OPEN API 서비스 목록 https://openapi.krx.co.kr/contents/OPP/INFO/service/OPPINFO004.cmd (제공 대상 기간 2010년 이후); KRX Data Marketplace https://data.krx.co.kr/ (개별종목·월/연도별 시세 메뉴); KRX 데이터 구입안내 https://openapi.krx.co.kr/contents/OPP/DATA/OPPDATA001.jsp (구매 및 심사 안내).
- 검증 상태: 저장소 데이터 확인 PASS, 공식 출처 범위 확인 PASS, 원본 누락 관측 복구 BLOCKED (공개 API 기간 부족 및 라이선스 증빙 부재), 코드 테스트 NOT RUN (문서 전용 조사).
- 남은 조치: 2007~2009 구간을 포함하는 적법한 월간 원본 가격 파일과 이용·재배포 허가가 확보되기 전까지 이 구간을 사용하는 Historical Backtest는 계속 거부한다. 데이터 확보 시 날짜·가격·재무 배열 인덱스 정렬 및 상장/상폐 종목 범위를 함께 재검증한다.
- 다음 우선순위: Current Strategy Simulation의 초기·월별 가격 입력을 실제 시장 데이터 로더와 연결하되, 기준월·출처·갱신일·결측 검증을 통과한 데이터만 사용한다. 자동으로 다음 달 가격을 만들어 내거나 미래 가격을 예측하지 않는다.


## PR #44 병합 및 Pages 배포 검증 (2026-12-16)
- PR #44: `chatgpt/document-kr-price-history-source-limit`, head SHA `aad69f8e014f498d44ba83d9f3afb89aaa2c4870`, 변경 파일 ROADMAP.md 1개.
- PR Workflow #146 / run `49706732987`: completed / SUCCESS. Python 데이터 파이프라인, 전략 smoke, 기업 발굴, JS 구문, Chromium, PC·태블릿 브라우저 회귀, 저장 필터·CSV, 유니버스, 실행 스냅샷, 후보 제외 감사, Current Simulation 원장·CSV·저장·전략 연결, Historical Backtest 결측 수익률, 가격 이상치 감사 전 단계 PASS. PR 이벤트의 deploy job SKIPPED는 정상.
- Diff 검토: 문서에 공식 출처 범위와 데이터 권한 미확인 사실만 추가. 코드·워크플로·API 키·시크릿 변경 없음.
- 실제 Squash Merge: `merged=true`, merge SHA / main SHA `7b7c08866867dba7845293ebec1f6a9faab927a2`.
- 기능 브랜치 `chatgpt/document-kr-price-history-source-limit`는 원격 보존.
- main SHA `7b7c08866867dba7845293ebec1f6a9faab927a2` 대상 Workflow #147 / run `49706892183`: test SUCCESS, deploy SUCCESS, `actions/deploy-pages@v4` SUCCESS.
- 배포 상태: DEPLOYED. GitHub Pages에 위 main SHA 산출물 배포 완료.
- 다음 우선순위: Current Strategy Simulation의 실제 가격 입력 연결을 진행한다. 현재 월간 데이터만 허용하며, 출처·기준월·갱신일·결측을 검증하고 데이터 공백이 있으면 기록을 거부한다.


## Current Strategy Simulation 실제 월간 가격 연결 및 출처 원장 (2026-12-16)
- 기능 브랜치: `chatgpt/current-simulation-market-price-input`.
- 실제 가격 조회는 `data.js`의 기존 US/KR 월간 데이터 로더를 사용한다. 선택 시장, 정확한 YYYY-MM, 티커별 유효 가격, 월 배열의 정렬·중복 여부를 확인하고 누락 가격은 부분 적용하지 않는다.
- 실제 가격 자동 입력은 데이터 메타데이터에 `price_redistribution_allowed: true`가 명시된 경우에만 허용한다. 현재 US/KR 메타데이터의 출처는 Yahoo Finance이나 재배포 허가 플래그가 없어 자동 입력은 의도적으로 차단된다.
- Yahoo의 공식 일반 약관은 서비스 콘텐츠 재사용·배포에 제한을 둔다. 현재 저장소의 Yahoo Finance 가격 파일에 대한 명시적 재배포 허가를 확인하지 못했으므로, 이 기능은 권한이 있는 공급원만 자동 사용하도록 fail-closed로 설계했다. 출처·기준월·갱신일은 JSON 원장과 CSV에 보존한다.
- 수동 가격 입력은 허용하되 각 월 행을 `수동 입력 (출처 미검증)`으로 표시한다. 결측 월 보간, 미래 가격 생성, 실제 거래는 하지 않는다.
- 테스트: 월 인덱스·중복·정렬·출처·갱신일·권한 플래그·티커 결측 단위 테스트, 원장 메타데이터 왕복 테스트, CSV 출처 열 테스트, Chromium 데스크톱/태블릿 뷰포트 테스트를 추가했다. 물리 PC/태블릿 실기기 검증은 별도이며 CI 뷰포트 테스트와 구분한다.
- 남은 blocker: Yahoo Finance 데이터 재배포 권한 또는 대체 라이선스가 확인된 데이터 공급원 필요. 권한이 확인되기 전 자동 가격 입력은 계속 차단한다.
- 다음 우선순위: 라이선스가 확인된 월간 가격 공급원을 확보한 뒤 Current Strategy Simulation 자동 입력을 활성화하고, 이후 전체 후보 종목과 상장폐지·결측 데이터 범위를 검증한다.
- 근거: Yahoo Terms of Service https://legal.yahoo.com/us/en/yahoo/terms/otos/index.html (콘텐츠 재사용 및 배포 제한). 본 기록은 저장 데이터에 대한 개별 라이선스 허가를 의미하지 않는다.



## PR #46 병합 및 Current Simulation 월간 가격 연결 검증 (2026-12-16)
- PR #46: `chatgpt/current-simulation-market-price-input`, head `5c2aaf2ed0406c2039d4aef2c9082cb12cef1eb0`.
- 기능 범위: 기존 US/KR 월간 데이터 로더를 Current Strategy Simulation에 연결하고, 시작/다음 월 가격의 시장·기준월·티커 유효성·날짜 순서·출처·갱신일을 검증한다. 출처 메타데이터가 월간 가격 재배포 허가를 명시하지 않으면 자동 입력을 fail-closed로 차단한다. 원장 및 CSV에 출처 문맥을 보존한다.
- PR Workflow #161 / run `49708635401`: completed / SUCCESS. 전체 필수 Node/Python 회귀, 저장 필터·CSV, 전체 유니버스 정책, 스냅샷, 후보 제외 감사, Current Simulation 원장·CSV·저장·전략 전달·시장 가격, Historical Backtest 결측 수익률, 가격 이상치, Chromium 데스크톱/태블릿 뷰포트 테스트 모두 PASS. 물리 PC/태블릿 실기기 검증 NOT RUN.
- 실제 Squash Merge: `merged=true`; merge SHA / main SHA `fc0ff95e909f4c364a2ec20a95099dff486a409f`. 기능 브랜치는 원격 보존.
- main SHA 대상 Workflow #162 / run `49708799259`: test SUCCESS, deploy SUCCESS, `actions/deploy-pages@v4` SUCCESS. GitHub Pages 배포 완료.
- 남은 blocker: 저장소의 US/KR 가격 메타데이터는 Yahoo Finance를 출처로 기록하지만 개별 데이터의 재배포 허가 증거가 없다. 따라서 자동 가격 입력은 현재 계속 차단된다. 라이선스가 확인된 공급원 또는 서면 허가가 확보되어야 활성화할 수 있다. 한국 가격 데이터의 2007-02 → 2009-04 달력 공백도 원본 관측치와 재배포 권한이 확보되지 않아 미복구 상태이며, 해당 구간 Historical Backtest는 연속성 검사로 거부한다.
- 다음 우선순위: 데이터 권한이 확인된 원본 가격 데이터 확보 전까지 자동 입력·데이터 복구를 임의로 구현하지 않는다. 확보 후 전체 유니버스의 상장폐지 종목·시점별 구성·가격/재무 결측 범위와 배열 정렬을 검증한다. 그 외 1단계/2단계 미완료 항목을 먼저 확인한다.


## Current Strategy Simulation 현금 수익률 가정 명시 (2026-12-16)
- 기준 main SHA: `63d614240443f14a234324b4432cb8eae48bab19`.
- 기능 브랜치: `chatgpt/explicit-cash-return-assumption`.
- 문제: 기존 원장 엔진과 화면이 현금 월간 수익률을 입력하지 않아도 기본값 0%로 처리했다. 이는 데이터 부족과 사용자가 명시적으로 가정한 0%를 구분하지 못했다.
- 변경: 현금 잔액이 남은 상태에서 다음 달을 반영하려면 월간 현금 수익률을 반드시 명시하도록 했다. 0%도 사용자가 직접 입력한 경우에만 적용한다. 현금 잔액이 0이면 현금 수익률은 적용 대상이 아니며 `not_applicable`로 기록한다.
- 원장 이력, 화면 표, CSV에 현금 수익률 상태와 명시적 가정값을 보존한다. 과거 스냅샷의 기존 필드는 제거하지 않고, 이전 형식의 이력은 `기록 없음`으로 표시한다.
- 테스트 추가: 현금 수익률 누락 거부, 명시적 0% 가정, 현금 없는 포트폴리오의 비적용 상태, CSV 상태/가정값 출력.
- PR #48: https://github.com/sharehousegirls/invest-simulation-web/pull/48. 기능 브랜치 `chatgpt/explicit-cash-return-assumption`, head `0df6f5c1a7ec3ec153d791b260bee49b2768289f`.
- PR CI run `49759103686`: SUCCESS. Python 데이터 파이프라인, 전략 smoke, 기업 발굴, JS 구문, 저장 필터/CSV, 전체 유니버스 정책, 스냅샷, 후보 제외 감사, Current Simulation 원장·CSV·저장·전략 전달·가격 데이터, Historical Backtest 결측 수익률, 가격 이상치, Chromium 데스크톱/태블릿 회귀 모두 PASS. 첫 run `49758889448`은 화면 열 순서 변경을 반영하지 않은 브라우저 assertion으로 실패했으며, 테스트 인덱스 수정 후 재실행 PASS.
- 실제 Squash Merge: `merged=true`, merge SHA / main SHA `59ba3fbe5ee1d0ef2d27d2afc0920a8f9993e97e`. 기능 브랜치는 원격 보존.
- main push Workflow #165 / run `49759369890`: test SUCCESS, deploy SUCCESS, `actions/deploy-pages@v4` SUCCESS. GitHub Pages에 위 main SHA 배포 완료.
- 로컬 실행 NOT RUN. CI Chromium 데스크톱/태블릿 뷰포트 PASS. 물리 PC/태블릿 실기기 검증 NOT RUN.
- 변경 파일: `current-simulation.html`, `js/current-simulation.js`, `js/current-simulation-ui.js`, `js/current-simulation-export.js`, `tests/current-simulation.mjs`, `tests/current-simulation-export.mjs`.
- 다음 우선순위: PR CI 결과 확인 후, 1단계 핵심 기능의 미완료 항목과 2단계 안정화 테스트를 다시 감사한다. 데이터 재배포 권한이 확인되지 않은 자동 가격 입력은 계속 차단한다.

- PR #48 1차 CI run `49758889448`: 핵심 로직·CSV·저장·전략 전달·가격 데이터 테스트 PASS. Current Simulation 브라우저 회귀에서 새 현금 수익률 표 열 추가 후 기존 가격 출처 열 인덱스가 변경된 테스트 assertion이 실패했다(테스트 자체의 열 인덱스 불일치).
- 수정: `tests/current-simulation-browser.mjs`에서 현금 수익률 열의 '현금 없음' 표시를 검증하고 가격 출처 열 인덱스를 갱신했다. 수정 head 기준 새 CI run에서 전체 검증을 다시 수행한다.


## Current Simulation 티커 입력 무결성 (2026-12-16)
- 기준 main SHA: `d27c2ebbb614f61c90467b3841b9d6e054106d72`.
- 기능 브랜치: `chatgpt/reject-duplicate-simulation-tickers`.
- 문제: 월간 가격 조회 함수가 중복 티커를 조용히 중복 제거하고, 앞뒤 공백이 포함된 티커도 허용했다. 호출자가 잘못된 후보 목록을 전달해도 입력 오류가 숨겨질 수 있었다.
- 변경: 중복 티커, 빈 문자열, 앞뒤 공백이 있는 티커를 명시적으로 거부한다. 유효한 티커는 입력 순서를 그대로 보존한다.
- 회귀 테스트: 중복·빈 티커·공백 티커 거부와 기존 정상 조회/결측/시장/출처/갱신일 검증을 유지한다.
- PR 및 CI 결과는 확인 후 기록한다. 로컬 실행 및 실기기 검증은 수행 전까지 NOT RUN.
- 다음 우선순위: 재배포 권한이 확인된 월간 가격 공급원 확보 여부, 전체 후보의 데이터 결측/상장폐지 범위, Current Simulation 전략 자동 실행과 통합 안정화.

- PR #50: https://github.com/sharehousegirls/invest-simulation-web/pull/50. 최초 run `49792146863`는 후속 커밋으로 취소됐으며, 최신 head `d8431a50a51146e12e992914ab98a429bc61873f`의 run `49792291766`는 `completed / success`. 데이터 파이프라인, 전략 smoke, 기업 발굴, 저장 필터·CSV, 유니버스, 스냅샷, 후보 제외 감사, Current Simulation 원장·CSV·저장·전략 연결·시장 가격, Historical Backtest 결측 수익률, 가격 이상치, Chromium 데스크톱/태블릿 브라우저 회귀 및 구문 검사가 모두 PASS. PR 이벤트의 deploy job SKIPPED는 정상. 로컬 실행 및 물리 PC/태블릿 실기기 검증은 NOT RUN.


## 월간 데이터 커버리지 감사 (2026-12-17)
- 기준 main SHA: `d0faa391ef4c32d6ca9a3529e22e0978f6ff1673`.
- 기능 브랜치: `chatgpt/monthly-data-coverage-audit`.
- PR: [#51](https://github.com/sharehousegirls/invest-simulation-web/pull/51).
- 기능 구현 및 CI 워크플로 변경 커밋: `e3fa092679fb865e541054ada477140d90a53317`. 최신 PR head와 해당 head의 최종 CI 결과는 PR #51 설명에 기록한다.
- 목적: 관측된 월 라벨 사이의 누락 달력 월과 티커별 가격 결측을 읽기 전용으로 집계해 데이터 공백을 0% 수익률이나 연속 월간 관측으로 오인하지 않도록 한다.
- 구현: `js/monthly-data-audit.js`에 월간 날짜 형식·중복·정렬 검증, 누락 월 목록 및 티커별 비정상/결측 가격 월 집계를 추가한다. 원본 배열과 기존 사용자 데이터는 변경하지 않는다.
- 테스트: `tests/monthly-data-audit.mjs`에서 한국 가격 데이터의 2007-02 → 2009-04 사이 25개월 공백, 티커별 결측/0 이하 가격, 중복·잘못된 월 라벨, 잘못된 시계열 타입을 검증한다.
- 로컬 검증: `node tests/monthly-data-audit.mjs` PASS.
- 전체 `npm test`, Chromium 데스크톱/태블릿 및 실기기 검증: PR CI 확인 전 NOT RUN.
- 범위 한계: 관측 데이터의 결측을 감사할 뿐 원본 가격 복구, 재배포 권한 부여, point-in-time 유니버스 제공 또는 과거 정확성 보장을 하지 않는다.
- 다음 우선순위: PR CI 통과 여부 확인 및 병합 조건 검토. 가격 재배포 권한이 확인되지 않은 자동 가격 입력은 계속 차단한다.


## CI 회귀 테스트 누락 보완 (2026-12-17)
- 기준 main SHA: `9c400d42c18fdee3964829f414327e5ded79917b`.
- 기능 브랜치: `chatgpt/ci-calendar-continuity-regression`.
- PR: 생성 후 기록.
- 감사 결과: `package.json`의 `npm test` 목록 중 `tests/backtest-calendar-continuity.mjs`가 기존 Actions workflow의 명시적 단계에서 누락되어 있었다. 나머지 package test 항목은 CI의 개별 단계로 실행되고 있었음.
- 변경: `.github/workflows/deploy.yml`에 Historical Backtest 달력 연속성 회귀 테스트 단계를 추가한다.
- 목적: 월간 데이터의 달력 공백을 압축해 계산하는 오류를 CI에서 계속 차단한다.
- 검증: PR CI에서 테스트 단계 성공을 확인한다. 물리 PC/태블릿 실기기 검증은 NOT RUN.
- 범위: 테스트 실행 누락만 보완하며 제품 코드·사용자 데이터·시크릿은 변경하지 않는다.


## 2026-12-17 — 최소 시가총액 필터의 결측 데이터 fail-closed 처리
- 기준 main SHA: `d15d72baf32b1c28fa38e7ec59a8fef5235f0e03`.
- 기능 브랜치: `chatgpt/reject-missing-market-cap`.
- 문제: `D.MINCAP > 0`인 시장에서도 시가총액 결측값이 `bigEnough()`를 통과했다. 이는 최소 시가총액 조건을 켠 상태에서 데이터가 없는 종목을 적격으로 취급하는 fail-open 동작이다.
- 변경: 양수 최소 시가총액 기준이 있으면 유한한 시가총액 관측치가 기준 이상인 경우에만 통과시킨다. 후보 제외 감사에서는 결측/비정상 시가총액을 `market-cap-missing-or-invalid`, 실제 기준 미달을 `below-minimum-market-cap`로 구분한다.
- 영향 범위: `bigEnough()`를 사용하는 점수·랭킹 기반 전략에 공통 적용한다. 사용자 저장 필터, 저장 데이터, 시장 데이터, API 키·시크릿, workflow 설정은 변경하지 않는다.
- 회귀 테스트: 결측 시가총액 거부, 제외 사유 구분, 기준 미달 거부를 `tests/candidate-exclusion-audit.mjs`에 추가한다. 기존 후보 제외 및 선택 유니버스 검증을 유지한다.
- 검증: 로컬 checkout이 없는 실행 환경이므로 로컬 전체 테스트는 NOT RUN. PR CI에서 필수 회귀 및 Chromium 데스크톱/태블릿 뷰포트 테스트를 확인한다. 물리 PC/태블릿 실기기 검증은 NOT RUN.
- 데이터 한계: 이 변경은 현재 데이터셋의 결측 시가총액을 보수적으로 제외할 뿐 point-in-time 시가총액이나 과거 상장/상폐 유니버스를 제공하지 않는다.
- 다음 우선순위: 전체 전략별 후보 캡처·제외 감사 범위를 계속 확인하고, point-in-time 유니버스 및 가격 데이터 재배포 권한 blocker는 해결 증거가 확보될 때까지 BLOCKED로 유지한다.
- PR #57: https://github.com/sharehousegirls/invest-simulation-web/pull/57; 기능 head SHA `7106327018f096816b42a816370ff3df1fb8b447`; Squash merge SHA / main SHA `b48d981e97e117bbb56afccd70889f97539a4bdf`.
- PR CI run `50048411274`: completed/success; Candidate exclusion audit, 저장 필터·CSV, 유니버스, 실행 스냅샷, Current Simulation, Historical Backtest, 데이터 품질, Chromium 데스크톱/태블릿 뷰포트 검증 전체 PASS. 로컬 전체 테스트 및 물리 PC/태블릿 실기기 검증 NOT RUN.
- Main push / Pages workflow run `50048829243`: completed/success; test/deploy 및 `actions/deploy-pages@v4` SUCCESS. GitHub Pages 배포 완료.


## 2026-12-17 — Effective strategy parameter snapshots
- 기준 main SHA: `c687e19e85a4a767b16cee171d81ddcf42ed4766`.
- 기능 브랜치: `chatgpt/effective-strategy-parameter-snapshots-20261217`.
- 목적: 과거 백테스트 실행 스냅샷에 화면에서 선택한 값만이 아니라 실제 전략 빌더가 정규화한 최종 매개변수를 보존한다.
- 변경: 자산배분·일반 팩터 전략은 기본값 적용 및 범위 보정 이후의 매개변수 객체를 반환하고, 멀티팩터 전략은 실제 실행 설정 객체를 반환한다. 스냅샷 생성 시 해당 객체를 JSON 복제해 실행 이후 UI 상태 변경과 분리한다.
- 검증: 스냅샷 직렬화 테스트에 전략 매개변수 보존 검증 추가. PR CI에서 전체 테스트와 Chromium 데스크톱/태블릿 회귀 확인 예정.
- 제한: 이 변경은 실행 설정 재현성을 개선하지만 point-in-time 가격·재무 데이터나 상장폐지 종목 유니버스를 생성하지 않는다.
- PR/CI/병합/배포 결과는 확인 후 추가한다. 로컬 테스트 및 물리 PC/태블릿 실기기 검증은 현재 실행 환경에서 NOT RUN.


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


## 2026-12-18 — CI executes the complete declared test suite
- Feature branch: `chatgpt/ci-run-full-npm-suite-20261218`.
- Scope: replace duplicated partial Node/Python workflow invocations with the repository's canonical `npm test` command, while retaining separate Chromium desktop/tablet browser regression steps.
- Rationale: ensure every test listed in `package.json` runs in CI, including storage, export, market-data, anomaly, and calendar-continuity regressions; prevent drift between the declared suite and workflow steps.
- No application logic, market data, user storage keys, credentials, secrets, or deployment settings changed.
- PR: [#61](https://github.com/sharehousegirls/invest-simulation-web/pull/61); feature head at PR creation `75147089b6d66e1a719f6f932e82a082c2717c15` (documentation follow-up commit may advance head).
- Validation: PR CI not yet surfaced by GitHub at initial query; recheck required. Local full suite NOT RUN in this remote-only execution. Physical PC/tablet testing NOT RUN; browser viewport checks remain in CI.

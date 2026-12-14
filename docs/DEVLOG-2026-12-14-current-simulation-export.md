# 개발 로그 — Current Simulation 내보내기 안전성 (2026-12-14)

- 기준 main: `54be7a1609c84049c85cf0ebd4f5652a40d208f8`
- 기능 브랜치: `chatgpt/current-simulation-export-hardening-mainline`
- PR: [#33](https://github.com/sharehousegirls/invest-simulation-web/pull/33)
- 현재 head SHA: `24d3c1fac529f84cb7fd173fd62cec2441b93feb`
- 범위: 시뮬레이션 이력의 DOM textContent 렌더링, CSV 셀 인용/따옴표 이스케이프/CRLF/UTF-8 BOM, 잘못된 이력값 검증.
- 결측 수익률은 빈 셀로 보존하며 0으로 치환하지 않는다.
- 신규 회귀 테스트: `tests/current-simulation-export.mjs`; npm test와 GitHub Actions 전용 단계에 등록.
- Workflow #99 (ID 49315932789)는 이전 head에서 실행 중이며 Chromium 설치 단계까지 성공, 아직 terminal 상태 아님. 이 실행에는 신규 CSV 전용 단계가 포함되지 않는다.
- 최신 head에 대한 workflow run/status는 아직 반환되지 않음: BLOCKED.
- 비교 결과: 기준 main 대비 ahead 9 / behind 0; 변경 파일 6개.
- 실제 PC/태블릿 기기 검증: NOT RUN.
- Squash merge: 미실행; 최신 head CI와 충돌 검증 완료 후에만 수행.
- 기능 브랜치는 병합 후에도 보존한다.

# 개발 로그 — Current Simulation 내보내기 안전성 (2026-12-14)

- 기준 main: `54be7a1609c84049c85cf0ebd4f5652a40d208f8`
- 기능 브랜치: `chatgpt/current-simulation-export-hardening-mainline`
- PR: [#33](https://github.com/sharehousegirls/invest-simulation-web/pull/33)
- PR 생성 시 head SHA: `a74e7b58928b55071a2bae97c579fb59b8a7fed5`
- 범위: 시뮬레이션 이력의 DOM textContent 렌더링, CSV 셀 인용/따옴표 이스케이프/CRLF/UTF-8 BOM, 잘못된 이력값 검증.
- 결측 수익률은 빈 셀로 보존하며 0으로 치환하지 않는다.
- 신규 회귀 테스트: `tests/current-simulation-export.mjs`; npm test에 등록.
- 비교 결과: main 기준 ahead 5 / behind 0; 변경 파일 5개.
- PR CI: 아직 workflow run이 반환되지 않음(BLOCKED). 개별 테스트는 CI 실행 후 확정한다.
- 실제 PC/태블릿 기기 검증: NOT RUN.
- Squash merge: 미실행; CI 및 충돌 검증 완료 후에만 수행.
- 기능 브랜치는 병합 후에도 보존한다.

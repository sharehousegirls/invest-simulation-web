# 개발 로그 — Current Simulation 내보내기 안전성 (2026-12-14)

- 기준 main: `54be7a1609c84049c85cf0ebd4f5652a40d208f8`
- 기능 브랜치: `chatgpt/current-simulation-export-hardening-mainline`
- 범위: 시뮬레이션 이력의 DOM textContent 렌더링, CSV 셀 인용/따옴표 이스케이프/CRLF/UTF-8 BOM, 잘못된 이력값 검증.
- 결측 수익률은 빈 셀로 보존하며 0으로 치환하지 않는다.
- 신규 회귀 테스트를 npm test에 등록한다.
- 실제 PC/태블릿 기기 검증: NOT RUN.
- PR 및 CI 결과는 후속 갱신한다.

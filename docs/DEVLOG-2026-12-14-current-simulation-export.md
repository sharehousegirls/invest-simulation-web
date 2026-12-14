# 개발 로그 — Current Simulation 내보내기 안전성 (2026-12-14)

- 기준 main: `684ab082990d01b9279f7d8c138d799dcfe2f822`
- 기능 브랜치: `chatgpt/current-simulation-export-hardening`
- 범위: Current Strategy Simulation의 성과 표 렌더링에서 사용자 제공 문자열을 HTML로 해석하지 않도록 DOM textContent로 출력하고, CSV를 RFC 호환 인용·따옴표 이스케이프·CRLF·UTF-8 BOM 형식으로 직렬화한다.
- 검증: CSV 쉼표/따옴표/개행, BOM, CRLF, 유효하지 않은 숫자 및 입력 형식 테스트를 추가하고 npm test에 등록했다.
- 데이터 의미: 결측 수익률은 빈 셀로 유지하며 0으로 치환하지 않는다. 수수료가 없는 기존 행은 0으로 기록한다.
- 보안: 기록 행은 DOM textContent로 생성해 사용자 입력이 HTML로 실행되지 않도록 한다.
- 브랜치/PR: PR 생성 후 번호와 head SHA를 갱신한다.
- 병합 SHA: 미병합.
- CI 및 Pages 배포: PR 생성 후 실행 결과 확인 예정.
- 실제 PC/태블릿 기기 검증: NOT RUN.

# 개발 로그 — Current Simulation 자동 저장 (2026-12-15)

- 기준 main SHA: 69ff2943ceeb2efac137279ef9efa1e141531475
- 기능 브랜치: chatgpt/current-simulation-local-persistence
- 목적: 현재 가상 시뮬레이션 원장을 같은 브라우저에서 재접속해도 복원할 수 있도록 별도 버전형 localStorage 키를 사용한다.
- 키: qlab-current-simulation-v1. 기존 사용자 설정·저장 필터 키는 읽거나 변경하지 않는다.
- 저장 시점: 새 시뮬레이션 시작, 다음 월 반영, JSON 스냅샷 복원 직후.
- 저장 데이터는 기존 serialize/parse 검증 경로를 통과하며 손상된 데이터는 화면에 안내하고 자동 적용하지 않는다.
- 저장 공간 오류는 시뮬레이션 계산을 취소하지 않고 JSON 스냅샷 별도 저장을 안내한다.
- 테스트: tests/current-simulation-storage.mjs (mock storage 기반); npm test 및 Actions에 등록.
- 실제 브라우저 저장/복원은 PR CI에서 검증 예정. 실제 PC·태블릿 기기 검증은 별도.
- 이 기능은 브라우저 로컬 저장이며 기기 간 동기화·서버 백업을 제공하지 않는다.
- 다음 우선순위: 전략 함수와 초기 포트폴리오 구성 연결, 데이터 출처/기준일 메타데이터.

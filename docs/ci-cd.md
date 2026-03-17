# Fire Walk CI/CD Guide

## 1) 브랜치 전략
- `main`: 프로덕션 배포 대상
- `feature/*`: 기능 개발
- `release/*`: 배포 직전 검증

## 2) 파이프라인 단계
1. Install: `npm ci`
2. Lint/Type check: `npm run lint`
3. Build FE: `npm run build`
4. API smoke test: `/health`, `/api/chat` 기본 검증
5. Docker image build + tag
6. Staging deploy
7. 승인 후 Production 점진 배포

## 3) 점진 배포 정책
- 카나리 권장: 10% -> 30% -> 100%
- 각 단계에서 최소 5~10분 지표 관찰
- 실패 시 자동/수동 롤백

## 4) 품질 게이트
- 계약 테스트: invalid payload가 400으로 처리되는지 확인
- 회귀 테스트: 대표 입력 세트 응답 형식 일관성 확인
- 부하 테스트: 목표 QPS에서 p95, 오류율 기준 만족
- 장애 테스트: 업스트림 타임아웃/429 시 폴백 동작 확인

## 5) 배포 후 검증
- `/health` 정상
- 핵심 사용자 플로우(제보 -> 매뉴얼 생성) 수동 확인
- 에러 로그 급증 여부 확인


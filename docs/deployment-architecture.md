# Fire Walk Deployment Architecture

## 1) 목표
- 브라우저에서 모델 키를 제거하고 서버만 Gemini를 호출한다.
- AI Studio 프로토타입 프롬프트를 버전 관리 가능한 서버 설정으로 전환한다.
- 운영 지표(지연, 오류, 요청량)를 수집해 실서비스 품질을 관리한다.

## 2) 컴포넌트
- `WebClient` (`src/*`): 사용자 입력/결과 렌더링
- `BackendAPI` (`server/index.js`): 인증 경계, 요청 검증, 레이트리밋, 응답 반환
- `PromptOrchestrator` (`server/config/manualPrompt.js`, `server/services/manualGenerator.js`): 프롬프트 버전/파라미터 관리
- `GeminiAPI` (`@google/genai`): 모델 추론
- `Guardrails` (`server/validation/chatContract.js`): 입력 계약 검증
- `ConversationStore` (`server/store/conversationStore.js`): 세션별 최근 대화 저장(메모리)

## 3) 요청 흐름
1. 클라이언트가 `/api/chat`으로 `fireType`, `location`, `locale` 전송
2. 서버가 JSON 계약 검증 및 레이트리밋 적용
3. 프롬프트 버전(`PROMPT_VERSION`)과 생성 파라미터로 Gemini 호출
4. 성공 시 `message`, `meta`, `requestId` 반환
5. 실패 시 표준 에러(`model_upstream_failed`)와 폴백 메시지 반환

## 4) 실배포 토폴로지 권장안
- FE: Vite build 산출물 정적 호스팅 (CDN)
- BE: 컨테이너 기반 Node.js 서비스 (Cloud Run/Render/Fly.io/EC2 중 택1)
- Secret: 플랫폼 시크릿 매니저에 `GEMINI_API_KEY` 저장
- 관측: 로그 수집 + 메트릭 대시보드 + 알림

## 5) 환경 분리
- `staging`: 실제와 유사한 트래픽/설정, 카나리 리허설
- `production`: 점진 배포(카나리 또는 블루그린), 즉시 롤백 경로 확보


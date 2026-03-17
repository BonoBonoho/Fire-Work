# Fire Walk API Spec (v1)

## Base URL
- 개발: `http://localhost:8080`
- 운영: `<your-api-domain>`

## 공통 규약
- Content-Type: `application/json`
- 응답에 `X-Request-Id` 헤더 포함
- 오류 응답은 `error` 필드와 사람 친화적 `message`를 제공

## 1) Health Check
### GET `/health`
#### Response 200
```json
{
  "status": "ok",
  "uptimeSec": 123,
  "now": "2026-03-16T12:00:00.000Z"
}
```

## 2) Chat
### POST `/api/chat`
AI 매뉴얼을 생성한다.

#### Request Body
```json
{
  "fireType": "주택 화재",
  "location": "서울특별시 강남구 역삼동",
  "locale": "ko-KR",
  "sessionId": "optional-session-id"
}
```

#### Validation
- `fireType`: 필수, 문자열, 최대 120자
- `location`: 필수, 문자열, 최대 120자
- `locale`: 선택, 문자열, 최대 20자, 기본값 `ko-KR`
- `sessionId`: 선택, 문자열, 최대 80자

#### Response 200
```json
{
  "message": "AI가 생성한 매뉴얼 텍스트",
  "meta": {
    "promptVersion": "v1.0.0",
    "model": "gemini-2.5-flash",
    "generationConfig": {
      "temperature": 0.4,
      "topP": 0.9,
      "maxOutputTokens": 1024
    },
    "retried": 0
  },
  "requestId": "uuid"
}
```

#### Response 400
```json
{
  "error": "invalid_request",
  "details": ["fireType is required"],
  "requestId": "uuid"
}
```

#### Response 429
```json
{
  "error": "rate_limited",
  "message": "요청이 많습니다. 잠시 후 다시 시도해주세요."
}
```

#### Response 502
```json
{
  "error": "model_upstream_failed",
  "message": "매뉴얼 생성 중 오류가 발생했습니다. 잠시 후 다시 시도해주세요.",
  "requestId": "uuid"
}
```

## 3) Chat Stream (SSE)
### POST `/api/chat/stream`
- `event: chunk` + `data: {"text":"..."}` 반복
- 완료 시 `event: done`
- 실패 시 `event: error`


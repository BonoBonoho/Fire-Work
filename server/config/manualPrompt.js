export const PROMPT_VERSION = "v1.0.0";
export const DEFAULT_MODEL = process.env.GEMINI_MODEL || "gemini-2.5-flash";

export const generationConfig = {
  temperature: Number(process.env.GEMINI_TEMPERATURE || "0.4"),
  topP: Number(process.env.GEMINI_TOP_P || "0.9"),
  maxOutputTokens: Number(process.env.GEMINI_MAX_OUTPUT_TOKENS || "1024"),
};

export function buildManualPrompt({ fireType, location, locale = "ko-KR" }) {
  return [
    `prompt_version: ${PROMPT_VERSION}`,
    `locale: ${locale}`,
    `화재 유형: ${fireType}`,
    `발생 위치: ${location}`,
    "",
    "위 정보를 바탕으로 화재 피해자를 위한 맞춤형 복구 매뉴얼을 작성해줘.",
    "다음 항목을 순서대로 포함해줘:",
    "1) 초기 대응 방법 (안전 확보)",
    "2) 피해 최소화 행동 가이드",
    "3) 화재 복구 절차 안내 (청소, 인테리어 등)",
    "4) 보험 청구 준비 서류 및 절차",
    "",
    "출력 규칙:",
    "- 사실 기반의 신뢰도 높은 안내",
    "- 과도한 단정 표현 금지",
    "- 한국어로 작성",
    "- 불릿/번호 형식으로 가독성 있게 작성",
  ].join("\n");
}

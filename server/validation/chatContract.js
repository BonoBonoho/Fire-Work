const MAX_TEXT_LEN = 120;

function asString(value) {
  return typeof value === "string" ? value.trim() : "";
}

export function validateChatRequest(payload) {
  const fireType = asString(payload?.fireType);
  const location = asString(payload?.location);
  const locale = asString(payload?.locale) || "ko-KR";
  const sessionId = asString(payload?.sessionId);

  const errors = [];

  if (!fireType) {
    errors.push("fireType is required");
  } else if (fireType.length > MAX_TEXT_LEN) {
    errors.push("fireType is too long");
  }

  if (!location) {
    errors.push("location is required");
  } else if (location.length > MAX_TEXT_LEN) {
    errors.push("location is too long");
  }

  if (locale.length > 20) {
    errors.push("locale is too long");
  }

  if (sessionId.length > 80) {
    errors.push("sessionId is too long");
  }

  return {
    ok: errors.length === 0,
    errors,
    value: {
      fireType,
      location,
      locale,
      sessionId: sessionId || null,
    },
  };
}

import { randomUUID } from "node:crypto";
import { validateChatRequest } from "../server/validation/chatContract.js";
import { generateManual } from "../server/services/manualGenerator.js";

export default async function handler(req, res) {
  const requestId = req.headers["x-request-id"] || randomUUID();
  res.setHeader("X-Request-Id", requestId);
  res.setHeader("Content-Type", "application/json");

  if (req.method !== "POST") {
    return res.status(405).json({
      error: "method_not_allowed",
      message: "POST only",
      requestId,
    });
  }

  const parsed = validateChatRequest(req.body || {});
  if (!parsed.ok) {
    return res.status(400).json({
      error: "invalid_request",
      details: parsed.errors,
      requestId,
    });
  }

  try {
    const result = await generateManual(parsed.value);
    return res.status(200).json({
      message: result.text,
      meta: result.meta,
      requestId,
    });
  } catch (err) {
    return res.status(502).json({
      error: "model_upstream_failed",
      message: "매뉴얼 생성 중 오류가 발생했습니다. 잠시 후 다시 시도해주세요.",
      requestId,
    });
  }
}

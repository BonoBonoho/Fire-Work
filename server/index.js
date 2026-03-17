import "dotenv/config";
import express from "express";
import { randomUUID } from "node:crypto";
import { validateChatRequest } from "./validation/chatContract.js";
import { generateManual } from "./services/manualGenerator.js";
import { appendConversation } from "./store/conversationStore.js";
import { rateLimit } from "./middleware/rateLimit.js";

const app = express();
const port = Number(process.env.PORT || "8080");

app.use(express.json({ limit: "1mb" }));

app.use((req, res, next) => {
  const requestId = req.headers["x-request-id"] || randomUUID();
  req.requestId = String(requestId);
  res.setHeader("X-Request-Id", req.requestId);
  req.startedAt = Date.now();
  next();
});

app.get("/health", (_req, res) => {
  res.json({
    status: "ok",
    uptimeSec: Math.floor(process.uptime()),
    now: new Date().toISOString(),
  });
});

app.post("/api/chat", rateLimit, async (req, res) => {
  const parsed = validateChatRequest(req.body);
  if (!parsed.ok) {
    return res.status(400).json({
      error: "invalid_request",
      details: parsed.errors,
      requestId: req.requestId,
    });
  }

  try {
    const result = await generateManual(parsed.value);
    appendConversation(parsed.value.sessionId, {
      ...parsed.value,
      answer: result.text,
      createdAt: new Date().toISOString(),
    });

    const elapsedMs = Date.now() - req.startedAt;
    console.log(
      JSON.stringify({
        level: "info",
        event: "chat.completed",
        requestId: req.requestId,
        elapsedMs,
      }),
    );

    return res.json({
      message: result.text,
      meta: result.meta,
      requestId: req.requestId,
    });
  } catch (error) {
    const elapsedMs = Date.now() - req.startedAt;
    console.error(
      JSON.stringify({
        level: "error",
        event: "chat.failed",
        requestId: req.requestId,
        elapsedMs,
        message: String(error?.message || error),
      }),
    );
    return res.status(502).json({
      error: "model_upstream_failed",
      message: "매뉴얼 생성 중 오류가 발생했습니다. 잠시 후 다시 시도해주세요.",
      requestId: req.requestId,
    });
  }
});

app.post("/api/chat/stream", rateLimit, async (req, res) => {
  const parsed = validateChatRequest(req.body);
  if (!parsed.ok) {
    return res.status(400).json({
      error: "invalid_request",
      details: parsed.errors,
      requestId: req.requestId,
    });
  }

  res.setHeader("Content-Type", "text/event-stream; charset=utf-8");
  res.setHeader("Cache-Control", "no-cache");
  res.setHeader("Connection", "keep-alive");

  try {
    const result = await generateManual(parsed.value);
    const chunks = result.text.match(/.{1,60}/g) || [];

    for (const chunk of chunks) {
      res.write(`event: chunk\n`);
      res.write(`data: ${JSON.stringify({ text: chunk })}\n\n`);
      await new Promise((resolve) => setTimeout(resolve, 10));
    }

    res.write(`event: done\n`);
    res.write(`data: ${JSON.stringify({ meta: result.meta })}\n\n`);
    res.end();
  } catch (_error) {
    res.write(`event: error\n`);
    res.write(
      `data: ${JSON.stringify({ message: "매뉴얼 생성 중 오류가 발생했습니다." })}\n\n`,
    );
    res.end();
  }
});

app.listen(port, () => {
  console.log(`Fire Walk API listening on port ${port}`);
});

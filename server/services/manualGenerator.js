import { GoogleGenAI } from "@google/genai";
import {
  buildManualPrompt,
  DEFAULT_MODEL,
  generationConfig,
  PROMPT_VERSION,
} from "../config/manualPrompt.js";

const apiKey = process.env.GEMINI_API_KEY || "";
const ai = new GoogleGenAI({ apiKey });

const REQUEST_TIMEOUT_MS = Number(process.env.GEMINI_TIMEOUT_MS || "12000");
const MAX_RETRIES = Number(process.env.GEMINI_MAX_RETRIES || "2");

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function timeoutPromise(ms) {
  return new Promise((_, reject) =>
    setTimeout(() => reject(new Error("gemini_timeout")), ms),
  );
}

function shouldRetry(errorMessage) {
  return /429|5\d\d|timeout/i.test(errorMessage);
}

export async function generateManual(input) {
  if (!apiKey) {
    throw new Error("missing_gemini_api_key");
  }

  const contents = buildManualPrompt(input);
  let lastError = null;

  for (let attempt = 0; attempt <= MAX_RETRIES; attempt += 1) {
    try {
      const response = await Promise.race([
        ai.models.generateContent({
          model: DEFAULT_MODEL,
          contents,
          config: generationConfig,
        }),
        timeoutPromise(REQUEST_TIMEOUT_MS),
      ]);

      return {
        text: response.text,
        meta: {
          promptVersion: PROMPT_VERSION,
          model: DEFAULT_MODEL,
          generationConfig,
          retried: attempt,
        },
      };
    } catch (error) {
      const message = String(error?.message || error);
      lastError = error;
      const canRetry = attempt < MAX_RETRIES && shouldRetry(message);
      if (!canRetry) break;
      await sleep(200 * 2 ** attempt);
    }
  }

  throw lastError || new Error("gemini_request_failed");
}

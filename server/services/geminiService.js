import { studySetSchema } from '../validators/schema.js';

export class AIResponseError extends Error {
  constructor(code, message, cause) {
    super(message);
    this.code = code;
    this.cause = cause;
  }
}

const MODEL = process.env.GEMINI_MODEL || 'gemini-2.5-flash';
const API_BASE = 'https://generativelanguage.googleapis.com/v1beta/models';
const REQUEST_TIMEOUT_MS = 25000;

const SYSTEM_INSTRUCTIONS = `You are a study material generator. Given raw notes or a topic, produce exactly:
- 8 flashcards (question + answer + one representative emoji)
- 5 multiple-choice quiz questions (4 options each, one correctAnswer that exactly matches one of the options)
- 1 short summary (2-3 sentences)

Rules:
- Every answer, option, and summary sentence must be 20 words or fewer.
- The emoji should visually represent the flashcard's concept (e.g. 🧬 for genetics, ⚛️ for physics). Pick one emoji only, no combos.
- Base everything on the provided notes. If the notes are thin, use general knowledge of the topic to fill gaps sensibly.
- Return ONLY raw JSON matching this exact shape, no markdown fences, no commentary:
{"title":"","summary":"","flashcards":[{"question":"","answer":"","emoji":""}],"quiz":[{"question":"","options":["","","",""],"correctAnswer":""}]}`;

function buildRepairPrompt(notesText, brokenOutput, validationIssue) {
  return `The following output was supposed to be valid JSON matching a specific schema but it failed validation.

Validation problem: ${validationIssue}

Broken output:
${brokenOutput}

Remember, this all needs to be based on the original notes below — don't invent unrelated content while fixing the schema:
${notesText}

Return ONLY the corrected JSON, matching this exact shape, no markdown fences, no commentary:
{"title":"","summary":"","flashcards":[{"question":"","answer":"","emoji":""}],"quiz":[{"question":"","options":["","","",""],"correctAnswer":""}]}`;
}

async function callGeminiRaw(promptText, externalSignal) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new AIResponseError('CONFIG_ERROR', 'GEMINI_API_KEY is not set on the server.');
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(new Error('timeout')), REQUEST_TIMEOUT_MS);
  const onExternalAbort = () => controller.abort(externalSignal.reason);
  externalSignal?.addEventListener('abort', onExternalAbort);

  try {
    const res = await fetch(`${API_BASE}/${MODEL}:generateContent?key=${apiKey}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: controller.signal,
      body: JSON.stringify({
        contents: [{ parts: [{ text: promptText }] }],
        generationConfig: {
          temperature: 0.4,
          maxOutputTokens: 2048,
          responseMimeType: 'application/json',
        },
      }),
    });

    if (res.status === 429) {
      throw new AIResponseError('RATE_LIMITED', 'Gemini rate limit hit. Wait a moment and retry.');
    }
    if (!res.ok) {
      const body = await res.text().catch(() => '');
      throw new AIResponseError('UPSTREAM_ERROR', `Gemini returned ${res.status}.`, body);
    }

    const data = await res.json();
    const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!text) {
      throw new AIResponseError('MALFORMED_RESPONSE', 'Gemini response had no text content.');
    }
    return text;
  } catch (err) {
    if (err instanceof AIResponseError) throw err;
    if (err.name === 'AbortError' || controller.signal.reason?.message === 'timeout') {
      throw new AIResponseError('TIMEOUT', 'Gemini took too long to respond.');
    }
    throw new AIResponseError('NETWORK_ERROR', 'Could not reach Gemini.', err);
  } finally {
    clearTimeout(timeout);
    externalSignal?.removeEventListener('abort', onExternalAbort);
  }
}

// Gemini's JSON mode is usually clean, but "usually" isn't good enough here —
// strip stray markdown fences or leading/trailing prose defensively.
function extractJson(rawText) {
  const fenced = rawText.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const candidate = fenced ? fenced[1] : rawText;
  const firstBrace = candidate.indexOf('{');
  const lastBrace = candidate.lastIndexOf('}');
  if (firstBrace === -1 || lastBrace === -1) return null;
  try {
    return JSON.parse(candidate.slice(firstBrace, lastBrace + 1));
  } catch {
    return null;
  }
}

export async function generateStudySet(notesText, { signal } = {}) {
  const userPrompt = `${SYSTEM_INSTRUCTIONS}\n\nNotes:\n${notesText}`;
  const rawText = await callGeminiRaw(userPrompt, signal);
  console.log('--- NOTES SENT ---\n', notesText, '\n--- RAW GEMINI RESPONSE ---\n', rawText);

  const parsed = extractJson(rawText);
  const firstAttempt = parsed ? studySetSchema.safeParse(parsed) : { success: false, error: { message: 'not valid JSON' } };

  if (firstAttempt.success) return firstAttempt.data;

  // One repair pass: hand the broken output back to the model with the specific
  // validation failure and ask it to fix its own mistake.
  const issue = parsed ? firstAttempt.error.issues?.[0]?.message ?? 'schema mismatch' : 'response was not valid JSON';
  const repairText = await callGeminiRaw(buildRepairPrompt(notesText, rawText.slice(0, 4000), issue), signal);
  const repaired = extractJson(repairText);
  const secondAttempt = repaired ? studySetSchema.safeParse(repaired) : { success: false };

  if (secondAttempt.success) return secondAttempt.data;

  throw new AIResponseError('MALFORMED_RESPONSE', 'Gemini could not produce a valid study set after a repair attempt.');
}
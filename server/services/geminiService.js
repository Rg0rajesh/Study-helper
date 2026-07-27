import { studySetSchema } from '../validators/schema.js';
import { AIResponseError } from './aiErrors.js';
import { SYSTEM_INSTRUCTIONS, buildRegeneratePrompt } from './prompts.js';
import { extractJson } from './jsonExtract.js';

export { AIResponseError };

const MODEL = process.env.GEMINI_MODEL || 'gemini-2.5-flash';
const API_BASE = 'https://generativelanguage.googleapis.com/v1beta/models';
const REQUEST_TIMEOUT_MS = 25000;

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

export async function generateStudySet(notesText, { signal } = {}) {
  const userPrompt = `${SYSTEM_INSTRUCTIONS}\n\nNotes:\n${notesText}`;
  const rawText = await callGeminiRaw(userPrompt, signal);

  const parsed = extractJson(rawText);
  const firstAttempt = parsed ? studySetSchema.safeParse(parsed) : { success: false, error: { message: 'not valid JSON' } };

  if (firstAttempt.success) return firstAttempt.data;

  // Don't hand the broken output back for the model to "patch" — that invites exactly the
  // kind of cross-contamination where old template text and real content get scrambled
  // together. Instead, regenerate cleanly from the original notes.
  const issue = parsed ? firstAttempt.error.issues?.[0]?.message ?? 'schema mismatch' : 'response was not valid JSON';
  const retryText = await callGeminiRaw(buildRegeneratePrompt(notesText, issue), signal);
  const retried = extractJson(retryText);
  const secondAttempt = retried ? studySetSchema.safeParse(retried) : { success: false };

  if (secondAttempt.success) return secondAttempt.data;

  throw new AIResponseError('MALFORMED_RESPONSE', 'Gemini could not produce a valid study set after a retry.');
}

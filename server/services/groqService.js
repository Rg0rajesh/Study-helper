import { studySetSchema } from '../validators/schema.js';
import { AIResponseError } from './aiErrors.js';
import { SYSTEM_INSTRUCTIONS, buildRegeneratePrompt } from './prompts.js';
import { extractJson } from './jsonExtract.js';

const MODEL = process.env.GROQ_MODEL || 'openai/gpt-oss-20b';
const API_URL = 'https://api.groq.com/openai/v1/chat/completions';
const REQUEST_TIMEOUT_MS = 25000;

async function callGroqRaw(promptText, externalSignal) {
  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) {
    throw new AIResponseError('CONFIG_ERROR', 'GROQ_API_KEY is not set on the server.');
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(new Error('timeout')), REQUEST_TIMEOUT_MS);
  const onExternalAbort = () => controller.abort(externalSignal.reason);
  externalSignal?.addEventListener('abort', onExternalAbort);

  try {
    const res = await fetch(API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      signal: controller.signal,
      body: JSON.stringify({
        model: MODEL,
        messages: [{ role: 'user', content: promptText }],
        temperature: 0.4,
        max_tokens: 2048,
        response_format: { type: 'json_object' },
      }),
    });

    if (res.status === 429) {
      throw new AIResponseError('RATE_LIMITED', 'Groq rate limit hit. Wait a moment and retry.');
    }
    if (!res.ok) {
      const body = await res.text().catch(() => '');
      throw new AIResponseError('UPSTREAM_ERROR', `Groq returned ${res.status}.`, body);
    }

    const data = await res.json();
    const text = data?.choices?.[0]?.message?.content;
    if (!text) {
      throw new AIResponseError('MALFORMED_RESPONSE', 'Groq response had no text content.');
    }
    return text;
  } catch (err) {
    if (err instanceof AIResponseError) throw err;
    if (err.name === 'AbortError' || controller.signal.reason?.message === 'timeout') {
      throw new AIResponseError('TIMEOUT', 'Groq took too long to respond.');
    }
    throw new AIResponseError('NETWORK_ERROR', 'Could not reach Groq.', err);
  } finally {
    clearTimeout(timeout);
    externalSignal?.removeEventListener('abort', onExternalAbort);
  }
}

export async function generateStudySet(notesText, { signal } = {}) {
  const userPrompt = `${SYSTEM_INSTRUCTIONS}\n\nNotes:\n${notesText}`;
  const rawText = await callGroqRaw(userPrompt, signal);

  const parsed = extractJson(rawText);
  const firstAttempt = parsed ? studySetSchema.safeParse(parsed) : { success: false, error: { message: 'not valid JSON' } };

  if (firstAttempt.success) return firstAttempt.data;

  const issue = parsed ? firstAttempt.error.issues?.[0]?.message ?? 'schema mismatch' : 'response was not valid JSON';
  const retryText = await callGroqRaw(buildRegeneratePrompt(notesText, issue), signal);
  const retried = extractJson(retryText);
  const secondAttempt = retried ? studySetSchema.safeParse(retried) : { success: false };

  if (secondAttempt.success) return secondAttempt.data;

  throw new AIResponseError('MALFORMED_RESPONSE', 'Groq could not produce a valid study set after a retry.');
}

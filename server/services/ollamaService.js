import { studySetSchema } from '../validators/schema.js';
import { AIResponseError } from './aiErrors.js';
import { SYSTEM_INSTRUCTIONS, buildRegeneratePrompt } from './prompts.js';
import { extractJson } from './jsonExtract.js';

const MODEL = process.env.OLLAMA_MODEL || 'llama3.1';
const HOST = process.env.OLLAMA_HOST || 'http://localhost:11434';
// Local inference on CPU can be genuinely slow, especially for a first request while the
// model loads into memory — give this more headroom than the hosted providers get.
const REQUEST_TIMEOUT_MS = 60000;

async function callOllamaRaw(promptText, externalSignal) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(new Error('timeout')), REQUEST_TIMEOUT_MS);
  const onExternalAbort = () => controller.abort(externalSignal.reason);
  externalSignal?.addEventListener('abort', onExternalAbort);

  try {
    const res = await fetch(`${HOST}/api/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: controller.signal,
      body: JSON.stringify({
        model: MODEL,
        messages: [{ role: 'user', content: promptText }],
        format: 'json',
        stream: false,
        options: { temperature: 0.4 },
      }),
    });

    if (!res.ok) {
      const body = await res.text().catch(() => '');
      // A common case here: the model hasn't been pulled yet (`ollama pull <model>`).
      // Surface Ollama's own message since it usually says exactly that.
      throw new AIResponseError('UPSTREAM_ERROR', `Ollama returned ${res.status}: ${body.slice(0, 200)}`, body);
    }

    const data = await res.json();
    const text = data?.message?.content;
    if (!text) {
      throw new AIResponseError('MALFORMED_RESPONSE', 'Ollama response had no message content.');
    }
    return text;
  } catch (err) {
    if (err instanceof AIResponseError) throw err;
    if (err.name === 'AbortError' || controller.signal.reason?.message === 'timeout') {
      throw new AIResponseError('TIMEOUT', 'Ollama took too long to respond — a large model on CPU can be slow, especially on the first request.');
    }
    // fetch failing outright here almost always means the Ollama daemon isn't running.
    throw new AIResponseError('NETWORK_ERROR', `Could not reach Ollama at ${HOST}. Is 'ollama serve' running?`, err);
  } finally {
    clearTimeout(timeout);
    externalSignal?.removeEventListener('abort', onExternalAbort);
  }
}

export async function generateStudySet(notesText, { signal } = {}) {
  const userPrompt = `${SYSTEM_INSTRUCTIONS}\n\nNotes:\n${notesText}`;
  const rawText = await callOllamaRaw(userPrompt, signal);

  const parsed = extractJson(rawText);
  const firstAttempt = parsed ? studySetSchema.safeParse(parsed) : { success: false, error: { message: 'not valid JSON' } };

  if (firstAttempt.success) return firstAttempt.data;

  const issue = parsed ? firstAttempt.error.issues?.[0]?.message ?? 'schema mismatch' : 'response was not valid JSON';
  const retryText = await callOllamaRaw(buildRegeneratePrompt(notesText, issue), signal);
  const retried = extractJson(retryText);
  const secondAttempt = retried ? studySetSchema.safeParse(retried) : { success: false };

  if (secondAttempt.success) return secondAttempt.data;

  throw new AIResponseError('MALFORMED_RESPONSE', 'Ollama could not produce a valid study set after a retry. Smaller local models sometimes struggle to follow the schema strictly — try a larger model if this persists.');
}

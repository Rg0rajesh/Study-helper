import { generateRequestSchema } from '../validators/schema.js';
import { generateStudySet as generateWithGemini } from '../services/geminiService.js';
import { generateStudySet as generateWithGroq } from '../services/groqService.js';
import { generateStudySet as generateWithOllama } from '../services/ollamaService.js';
import { generateMockStudySet } from '../services/mockService.js';
import { AIResponseError } from '../services/aiErrors.js';

const PROVIDERS = { gemini: generateWithGemini, groq: generateWithGroq, ollama: generateWithOllama };
// Ollama has no API key — null here means "no key required, just try it".
const KEY_ENV_BY_PROVIDER = { gemini: 'GEMINI_API_KEY', groq: 'GROQ_API_KEY', ollama: null };

const STATUS_BY_CODE = {
  VALIDATION_ERROR: 400,
  CONFIG_ERROR: 500,
  RATE_LIMITED: 429,
  TIMEOUT: 504,
  NETWORK_ERROR: 502,
  UPSTREAM_ERROR: 502,
  MALFORMED_RESPONSE: 502,
  ABORTED: 499,
};

export async function generate(req, res) {
  const parsedBody = generateRequestSchema.safeParse(req.body);
  if (!parsedBody.success) {
    return res.status(400).json({
      error: { code: 'VALIDATION_ERROR', message: parsedBody.error.issues[0]?.message ?? 'Invalid request.' },
    });
  }

  // AI_PROVIDER picks which real provider to use when not in mock mode. Defaults to gemini
  // so existing setups don't need to change anything to keep working.
  const providerName = (process.env.AI_PROVIDER || 'gemini').toLowerCase();
  const provider = PROVIDERS[providerName] ?? PROVIDERS.gemini;
  const keyEnvVar = KEY_ENV_BY_PROVIDER[providerName];
  const hasProviderKey = keyEnvVar === null ? true : !!process.env[keyEnvVar ?? 'GEMINI_API_KEY'];
  const useMock = process.env.USE_MOCK === 'true' || !hasProviderKey;

  const scenario = req.get('x-mock-scenario');
  const controller = new AbortController();
  res.on('close', () => {
    if (!res.writableEnded && !res.headersSent) controller.abort(new Error('client disconnected'));
  });

  try {
    const studySet = useMock
      ? await generateMockStudySet(parsedBody.data.text, { scenario, signal: controller.signal })
      : await provider(parsedBody.data.text, { signal: controller.signal });

    return res.json(studySet);
  } catch (err) {
    if (err instanceof AIResponseError) {
      return res.status(STATUS_BY_CODE[err.code] ?? 500).json({ error: { code: err.code, message: err.message } });
    }
    console.error('Unexpected error in /api/generate:', err);
    return res.status(500).json({ error: { code: 'SERVER_ERROR', message: 'Something went wrong on our end.' } });
  }
}

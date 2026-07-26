import { generateRequestSchema } from '../validators/schema.js';
import { generateStudySet, AIResponseError } from '../services/geminiService.js';
import { generateMockStudySet } from '../services/mockService.js';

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

  const useMock = process.env.USE_MOCK === 'true' || !process.env.GEMINI_API_KEY;
  const scenario = req.get('x-mock-scenario');
  const controller = new AbortController();
  res.on('close', () => {
    if (!res.writableEnded && !res.headersSent) controller.abort(new Error('client disconnected'));
  });

  try {
    const studySet = useMock
      ? await generateMockStudySet(parsedBody.data.text, { scenario, signal: controller.signal })
      : await generateStudySet(parsedBody.data.text, { signal: controller.signal });

    return res.json(studySet);
  } catch (err) {
    if (err instanceof AIResponseError) {
      return res.status(STATUS_BY_CODE[err.code] ?? 500).json({ error: { code: err.code, message: err.message } });
    }
    console.error('Unexpected error in /api/generate:', err);
    return res.status(500).json({ error: { code: 'SERVER_ERROR', message: 'Something went wrong on our end.' } });
  }
}

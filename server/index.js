import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import generateRoutes from './routes/generate.js';
import { errorHandler } from './middleware/errorHandler.js';

const app = express();

app.use(cors());
app.use(express.json({ limit: '1mb' }));
app.use('/api', generateRoutes);
app.use(errorHandler);

const port = process.env.PORT || 5000;
app.listen(port, () => {
  const providerName = (process.env.AI_PROVIDER || 'gemini').toLowerCase();
  const keyEnvVar = providerName === 'groq' ? 'GROQ_API_KEY' : providerName === 'ollama' ? null : 'GEMINI_API_KEY';
  const hasKey = keyEnvVar === null ? true : !!process.env[keyEnvVar];
  const mode = process.env.USE_MOCK === 'true' || !hasKey ? 'mock' : `live: ${providerName}`;
  console.log(`Study Assistant API listening on :${port} (${mode} mode)`);
});

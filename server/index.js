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

const port = process.env.PORT || 5001;
app.listen(port, () => {
  const mode = process.env.USE_MOCK === 'true' || !process.env.GEMINI_API_KEY ? 'mock' : 'live';
  console.log(`Study Assistant API listening on :${port} (${mode} mode)`);
});


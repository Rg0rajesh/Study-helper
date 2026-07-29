// Vercel's Node runtime accepts an Express app directly as a request handler —
// this file just re-exports it so Vercel can find and invoke it per-request.
import app from '../index.js';

export default app;

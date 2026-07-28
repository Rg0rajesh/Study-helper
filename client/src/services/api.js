import axios from 'axios';

// In dev, Vite's proxy forwards '/api' to localhost:5000 (see vite.config.js).
// In production the client and server are on different domains (Vercel + Render),
// so there's no proxy — VITE_API_URL must point at the deployed server directly.
const baseURL = import.meta.env.VITE_API_URL ? `${import.meta.env.VITE_API_URL}/api` : '/api';
const client = axios.create({ baseURL });

export class ApiError extends Error {
  constructor(code, message) {
    super(message);
    this.code = code;
  }
}

export async function generateStudySet(text, { signal } = {}) {
  try {
    const res = await client.post('/generate', { text }, { signal });
    return res.data;
  } catch (err) {
    if (axios.isCancel(err) || err.code === 'ERR_CANCELED') {
      throw new ApiError('ABORTED', 'Request cancelled.');
    }
    if (!err.response) {
      throw new ApiError('NETWORK_ERROR', 'Could not reach the server. Check your connection.');
    }
    const { code, message } = err.response.data?.error ?? {};
    throw new ApiError(code ?? 'SERVER_ERROR', message ?? 'Something went wrong.');
  }
}
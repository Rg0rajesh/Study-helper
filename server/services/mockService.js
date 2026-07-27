import { AIResponseError } from './geminiService.js';

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const SAMPLE_EMOJI = ['📚', '🧠', '🔬', '🧮', '🌍', '⚗️', '📐', '🧬'];

const SAMPLE_SET = {
  title: 'Mock study set',
  summary: 'This is a mock response generated without calling Gemini, useful for local UI development.',
  flashcards: Array.from({ length: 8 }, (_, i) => ({
    question: `Mock flashcard question ${i + 1}?`,
    answer: `Mock answer ${i + 1}.`,
    emoji: SAMPLE_EMOJI[i % SAMPLE_EMOJI.length],
  })),
  quiz: Array.from({ length: 5 }, (_, i) => ({
    question: `Mock quiz question ${i + 1}?`,
    options: ['Option A', 'Option B', 'Option C', 'Option D'],
    correctAnswer: 'Option A',
  })),
};

// Scenario is read from a header the frontend sets in dev tools, or defaults to 'success'.
// This lets you demo every error state on demand without needing the real API to fail.
export async function generateMockStudySet(notesText, { scenario = 'success', signal } = {}) {
  await wait(1200);
  if (signal?.aborted) throw new AIResponseError('ABORTED', 'Request aborted.');

  switch (scenario) {
    case 'timeout':
      await wait(30000);
      return SAMPLE_SET;
    case 'network':
      throw new AIResponseError('NETWORK_ERROR', 'Simulated network failure.');
    case 'rate_limited':
      throw new AIResponseError('RATE_LIMITED', 'Simulated rate limit.');
    case 'malformed':
      throw new AIResponseError('MALFORMED_RESPONSE', 'Simulated malformed response after repair attempt.');
    default:
      return { ...SAMPLE_SET, title: `Study set: ${notesText.slice(0, 40)}${notesText.length > 40 ? '…' : ''}` };
  }
}

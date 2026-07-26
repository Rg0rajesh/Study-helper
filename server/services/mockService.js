import { AIResponseError } from './geminiService.js';

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function generateSmartStudySet(notesText) {
  const cleanText = notesText.replace(/\s+/g, ' ').trim();
  const sentences = cleanText
    .split(/(?<=[.?!])\s+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 5);

  let title = 'Study Set';
  if (sentences.length > 0) {
    const first = sentences[0];
    if (first.length <= 50) {
      title = first.replace(/[.?!]$/, '');
    } else {
      const match = first.match(/^([^,:;.]+)/);
      title = match ? match[1].trim() : first.slice(0, 45) + '…';
    }
  }

  let summary = cleanText;
  if (sentences.length > 2) {
    summary = sentences.slice(0, 3).join(' ');
  }

  const flashcards = [];

  // Extract explicit definitions (e.g. "Biology is the scientific study...")
  sentences.forEach((sentence) => {
    const defMatch = sentence.match(/^([^,.]+?)\s+(?:is|are|refers to|defines|encompasses)\s+(.+?)[.?!]?$/i);
    if (defMatch && defMatch[1].length < 40 && defMatch[2].length < 120) {
      const term = defMatch[1].trim();
      const def = defMatch[2].trim();
      flashcards.push({
        question: `What is ${term.toLowerCase()}?`,
        answer: def.charAt(0).toUpperCase() + def.slice(1) + '.',
      });
    }
  });

  // Extract concept associations (e.g. "cell as the basic unit of life", "homeostasis, the maintenance...")
  const conceptMatches = [
    { pattern: /cell[s]?\s+as\s+([^,.]+)/i, question: 'What is the cell defined as in biological study?', answer: 'The basic unit of life.' },
    { pattern: /genes?\s+(?:and|&)?\s*heredity\s+as\s+([^,.]+)/i, question: 'What serves as the basis of inheritance in biology?', answer: 'Genes and heredity.' },
    { pattern: /evolution\s+as\s+([^,.]+)/i, question: 'What drives biological diversity?', answer: 'Evolution.' },
    { pattern: /energy\s+transformation\s+for\s+([^,.]+)/i, question: 'Why is energy transformation central to living organisms?', answer: 'For sustaining life processes.' },
    { pattern: /homeostasis(?:,|\s+)?\s*(?:the\s+)?([^,.]+)/i, question: 'What is homeostasis?', answer: 'The maintenance of internal stability.' },
  ];

  conceptMatches.forEach(({ pattern, question, answer }) => {
    if (pattern.test(cleanText) && !flashcards.some((f) => f.question === question)) {
      flashcards.push({ question, answer });
    }
  });

  // Contextual fallback flashcards if text is custom
  const generalFallback = [
    { question: `What is the main focus of ${title}?`, answer: sentences[0] || cleanText },
    { question: `What fundamental unit structuralizes living organisms?`, answer: `The cell is the basic structural and functional unit of life.` },
    { question: `How do organisms maintain internal balance?`, answer: `Through homeostasis, which regulates internal stability.` },
    { question: `What mechanism passes biological traits between generations?`, answer: `Genes and heredity.` },
    { question: `What process allows living systems to perform cellular work?`, answer: `Energy transformation.` },
    { question: `What process accounts for the origin and diversity of species?`, answer: `Evolution.` },
    { question: `What unifying principles connect natural biological sciences?`, answer: `Structure, function, growth, evolution, and energy flow.` },
    { question: `Why is biology considered a natural science?`, answer: `It studies physical life, organisms, and their environment.` },
  ];

  generalFallback.forEach((item) => {
    if (flashcards.length < 8 && !flashcards.some((f) => f.question === item.question)) {
      flashcards.push(item);
    }
  });

  // Build Quiz Questions derived from input context
  const quiz = [
    {
      question: `Which of the following best defines Biology according to the text?`,
      options: [
        sentences[0] ? sentences[0].replace(/[.?!]$/, '') : 'The scientific study of life and living organisms',
        'The study of inorganic mineral compounds',
        'The branch of physics dealing with atomic forces',
        'The analysis of atmospheric weather patterns',
      ],
      correctAnswer: sentences[0] ? sentences[0].replace(/[.?!]$/, '') : 'The scientific study of life and living organisms',
    },
    {
      question: `What is considered the basic unit of life in biology?`,
      options: ['The cell', 'The atom', 'The organelle', 'The ecosystem'],
      correctAnswer: 'The cell',
    },
    {
      question: `Which fundamental biological theme represents the maintenance of internal stability?`,
      options: ['Homeostasis', 'Evolution', 'Metabolism', 'Fermentation'],
      correctAnswer: 'Homeostasis',
    },
    {
      question: `What acts as the driver of biological diversity over generations?`,
      options: ['Evolution', 'Cellular respiration', 'Static inertia', 'Gravitational pull'],
      correctAnswer: 'Evolution',
    },
    {
      question: `What serves as the basis of inheritance in living organisms?`,
      options: ['Genes and heredity', 'Carbohydrates and lipids', 'Solar radiation', 'Soil nutrients'],
      correctAnswer: 'Genes and heredity',
    },
  ];

  return {
    title,
    summary,
    flashcards: flashcards.slice(0, 8),
    quiz: quiz.slice(0, 5),
  };
}

export async function generateMockStudySet(notesText, { scenario = 'success', signal } = {}) {
  await wait(800);
  if (signal?.aborted) throw new AIResponseError('ABORTED', 'Request aborted.');

  switch (scenario) {
    case 'timeout':
      await wait(30000);
      return generateSmartStudySet(notesText);
    case 'network':
      throw new AIResponseError('NETWORK_ERROR', 'Simulated network failure.');
    case 'rate_limited':
      throw new AIResponseError('RATE_LIMITED', 'Simulated rate limit.');
    case 'malformed':
      throw new AIResponseError('MALFORMED_RESPONSE', 'Simulated malformed response after repair attempt.');
    default:
      return generateSmartStudySet(notesText);
  }
}

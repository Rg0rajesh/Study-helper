import { z } from 'zod';

export const generateRequestSchema = z.object({
  text: z
    .string()
    .trim()
    .min(20, "Give me at least a couple of sentences to work with.")
    .max(6000, "That's too long — try trimming to the core notes (6000 char limit)."),
});

const flashcardSchema = z.object({
  question: z.string().min(1),
  answer: z.string().min(1),
  emoji: z.string().min(1).max(4).optional(),
});

const quizQuestionSchema = z
  .object({
    question: z.string().min(1),
    options: z.array(z.string().min(1)).length(4),
    correctAnswer: z.string().min(1),
  })
  .refine((q) => q.options.includes(q.correctAnswer), {
    message: 'correctAnswer must be one of the listed options',
  });

export const studySetSchema = z.object({
  title: z.string().min(1),
  summary: z.string().min(1),
  flashcards: z.array(flashcardSchema).length(8),
  quiz: z.array(quizQuestionSchema).length(5),
});

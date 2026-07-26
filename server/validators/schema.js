import { z } from 'zod';

export const generateRequestSchema = z.object({
  text: z
    .string()
    .trim()
    .min(3, "Please enter at least 3 characters.")
    .max(6000, "That's too long — try trimming to the core notes (6000 char limit)."),
});

const flashcardSchema = z.object({
  question: z.string().min(1),
  answer: z.string().min(1),
});

const quizQuestionSchema = z
  .object({
    question: z.string().min(1),
    options: z.array(z.string().min(1)).min(2),
    correctAnswer: z.string().min(1),
  })
  .refine((q) => q.options.includes(q.correctAnswer), {
    message: 'correctAnswer must be one of the listed options',
  });

export const studySetSchema = z.object({
  title: z.string().min(1),
  summary: z.string().min(1),
  flashcards: z.array(flashcardSchema).min(1),
  quiz: z.array(quizQuestionSchema).min(1),
});

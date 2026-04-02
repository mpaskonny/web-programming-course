import { z } from 'zod';

export const GitHubCallbackSchema = z.object({
  code: z.string().min(1, 'Code is required'),
});

export const CreateSessionSchema = z.object({
  questionCount: z.number().min(1).max(100).default(10),
});

// Валидация для отправки ответа
export const SubmitAnswerSchema = z.object({
  questionId: z.string().min(1),
  userAnswer: z.union([
    z.array(z.string()),  // для multiple-select
    z.string(),           // для essay
  ]),
});

// Валидация для оценки essay (admin)
export const GradeAnswerSchema = z.object({
  score: z.number().min(0).max(100),
  feedback: z.string().optional(),
});

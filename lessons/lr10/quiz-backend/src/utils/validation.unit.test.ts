import { describe, it, expect } from 'vitest';
import { CreateSessionSchema, SubmitAnswerSchema } from './validation.js';

describe('Validation schemas (unit)', () => {
  describe('CreateSessionSchema', () => {
    it('должен принимать валидный questionCount', () => {
      const result = CreateSessionSchema.safeParse({ questionCount: 5 });
      expect(result.success).toBe(true);
    });

    it('должен использовать default 10 если questionCount не указан', () => {
      const result = CreateSessionSchema.safeParse({});
      expect(result.success).toBe(true);
      expect(result.data?.questionCount).toBe(10);
    });

    it('должен отклонять questionCount меньше 1', () => {
      const result = CreateSessionSchema.safeParse({ questionCount: 0 });
      expect(result.success).toBe(false);
    });

    it('должен отклонять questionCount больше 100', () => {
      const result = CreateSessionSchema.safeParse({ questionCount: 101 });
      expect(result.success).toBe(false);
    });
  });

  describe('SubmitAnswerSchema', () => {
    it('должен принимать валидный ответ для multiple-select', () => {
      const result = SubmitAnswerSchema.safeParse({
        questionId: 'q1',
        userAnswer: ['A', 'C'],
      });
      expect(result.success).toBe(true);
    });

    it('должен принимать валидный ответ для essay', () => {
      const result = SubmitAnswerSchema.safeParse({
        questionId: 'q1',
        userAnswer: 'This is my answer',
      });
      expect(result.success).toBe(true);
    });

    it('должен отклонять отсутствие questionId', () => {
      const result = SubmitAnswerSchema.safeParse({
        userAnswer: ['A'],
      });
      expect(result.success).toBe(false);
    });
  });
});
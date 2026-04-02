import { describe, it, expect } from 'vitest';
import { scoringService } from './scoringService.js';

describe('ScoringService (unit)', () => {
  describe('scoreMultipleSelect', () => {
    it('должен давать +1 за каждый правильный ответ', () => {
      const score = scoringService.scoreMultipleSelect(['A', 'C', 'D'], ['A', 'C']);
      expect(score).toBe(2);
    });

    it('должен давать -0.5 за каждый неправильный ответ', () => {
      const score = scoringService.scoreMultipleSelect(['A', 'C', 'D'], ['A', 'B', 'C']);
      expect(score).toBe(1.5);
    });

    it('не должен опускаться ниже 0', () => {
      const score = scoringService.scoreMultipleSelect(['A', 'C'], ['B', 'D', 'E']);
      expect(score).toBe(0);
    });

    it('должен возвращать 0 при отсутствии ответов', () => {
      const score = scoringService.scoreMultipleSelect(['A', 'C'], []);
      expect(score).toBe(0);
    });
  });

  describe('scoreEssay', () => {
    const rubric = [
      { name: 'Clarity', maxPoints: 3 },
      { name: 'Examples', maxPoints: 2 },
    ];

    it('должен суммировать баллы по критериям', () => {
      const grades = [
        { criterion: 'Clarity', points: 3 },
        { criterion: 'Examples', points: 2 },
      ];
      const score = scoringService.scoreEssay(grades, rubric);
      expect(score).toBe(5);
    });

    it('не должен превышать максимум по критерию', () => {
      const grades = [
        { criterion: 'Clarity', points: 10 },
        { criterion: 'Examples', points: 2 },
      ];
      const score = scoringService.scoreEssay(grades, rubric);
      expect(score).toBe(3 + 2);
    });
  });
});
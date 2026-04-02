import { describe, it, expect } from 'vitest';
import { scoringService } from './scoringService.js';

describe('ScoringService', () => {
  describe('scoreMultipleSelect', () => {
    it('должен давать +1 за каждый правильный ответ', () => {
      const score = scoringService.scoreMultipleSelect(
        ['A', 'C', 'D'],
        ['A', 'C']
      );
      expect(score).toBe(2);
    });

    it('должен давать -0.5 за каждый неправильный ответ', () => {
      const score = scoringService.scoreMultipleSelect(
        ['A', 'C', 'D'],
        ['A', 'B', 'C']
      );
      expect(score).toBe(1.5);
    });

    it('не должен опускаться ниже 0', () => {
      const score = scoringService.scoreMultipleSelect(
        ['A', 'C', 'D'],
        ['B', 'E', 'F']
      );
      expect(score).toBe(0);
    });
  });

  describe('scoreEssay', () => {
    const rubric = [
      { name: 'Clarity', maxPoints: 3 },
      { name: 'Examples', maxPoints: 2 },
      { name: 'Code', maxPoints: 3 }
    ];

    it('должен суммировать баллы по критериям', () => {
      const grades = [
        { criterion: 'Clarity', points: 3 },
        { criterion: 'Examples', points: 2 },
        { criterion: 'Code', points: 3 }
      ];
      const score = scoringService.scoreEssay(grades, rubric);
      expect(score).toBe(8);
    });

    it('не должен превышать максимум по критерию', () => {
      const grades = [
        { criterion: 'Clarity', points: 10 },
        { criterion: 'Examples', points: 2 }
      ];
      const score = scoringService.scoreEssay(grades, rubric);
      expect(score).toBe(3 + 2);
    });
  });
});
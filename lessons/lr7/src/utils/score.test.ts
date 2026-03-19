import { describe, it, expect } from 'vitest';
import { calculateTotalScore, getCorrectAnswersCount, calculateAccuracy } from './score';
import type { Answer } from '../types/quiz';

describe('score utils', () => {
  describe('calculateTotalScore', () => {
    it('calculates total score from answers', () => {
      const answers: Answer[] = [
        { 
          questionId: '1', 
          selectedAnswers: [0],  
          isCorrect: true, 
          pointsEarned: 5 
        },
        { 
          questionId: '2', 
          selectedAnswers: [1],  
          isCorrect: true, 
          pointsEarned: 3 
        },
      ];
      
      expect(calculateTotalScore(answers)).toBe(8);
    });

    it('returns 0 for empty array', () => {
      expect(calculateTotalScore([])).toBe(0);
    });

    it('handles answers without pointsEarned', () => {
      const answers: Answer[] = [
        { 
          questionId: '1', 
          selectedAnswers: [0],  
          isCorrect: true 
        },
        { 
          questionId: '2', 
          selectedAnswers: [1],     
          isCorrect: false 
        },
      ];
      
      expect(calculateTotalScore(answers)).toBe(0);
    });
  });

  describe('getCorrectAnswersCount', () => {
    it('counts correct answers', () => {
      const answers: Answer[] = [
        { 
          questionId: '1', 
          selectedAnswers: [0],  
          isCorrect: true 
        },
        { 
          questionId: '2', 
          selectedAnswers: [1],  
          isCorrect: false 
        },
        { 
          questionId: '3', 
          selectedAnswers: [2],  
          isCorrect: true 
        },
      ];
      
      expect(getCorrectAnswersCount(answers)).toBe(2);
    });
  });

  describe('calculateAccuracy', () => {
    it('calculates percentage of correct answers', () => {
      const answers: Answer[] = [
        { 
          questionId: '1', 
          selectedAnswers: [0],  
          isCorrect: true 
        },
        { 
          questionId: '2', 
          selectedAnswers: [1],     
          isCorrect: true 
        },
        { 
          questionId: '3', 
          selectedAnswers: [2],     
          isCorrect: false 
        },
      ];
      
      expect(calculateAccuracy(answers)).toBe(67);
    });
  });
});
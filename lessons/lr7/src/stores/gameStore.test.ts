import { describe, it, expect, beforeEach } from 'vitest';
import { gameStore } from './gameStore';

describe('GameStore', () => {
  beforeEach(() => {
    gameStore.resetGame();
    // Добавляем вопросы, чтобы был currentQuestion
    gameStore.setQuestionsFromAPI([
      { id: 1, type: 'multiple-select', question: 'Q1', options: ['A', 'B'] } as any,
      { id: 2, type: 'essay', question: 'Q2' } as any,
    ]);
  });

  describe('initialization', () => {
    it('starts with correct default state', () => {
      expect(gameStore.gameStatus).toBe('idle');
      expect(gameStore.currentQuestionIndex).toBe(0);
      expect(gameStore.selectedAnswers).toEqual([]);
      expect(gameStore.answeredQuestions).toEqual([]);
      expect(gameStore.questions.length).toBe(2);
      expect(gameStore.score).toBe(0);
    });
  });

  describe('toggleAnswer', () => {
    it('adds answer to selection', () => {
      gameStore.startGame();  // <-- ВАЖНО: начинаем игру
      gameStore.toggleAnswer(0);
      expect(gameStore.selectedAnswers).toEqual([0]);
    });

    it('removes answer if already selected', () => {
      gameStore.startGame();  // <-- ВАЖНО: начинаем игру
      gameStore.toggleAnswer(0);
      gameStore.toggleAnswer(1);
      gameStore.toggleAnswer(0);
      
      expect(gameStore.selectedAnswers).toEqual([1]);
    });

    it('maintains order when adding multiple answers', () => {
      gameStore.startGame();  // <-- ВАЖНО: начинаем игру
      gameStore.toggleAnswer(2);
      gameStore.toggleAnswer(0);
      gameStore.toggleAnswer(1);
      expect(gameStore.selectedAnswers).toEqual([0, 1, 2]);
    });

    it('does nothing if game not started', () => {
      // Не вызываем startGame()
      gameStore.toggleAnswer(0);
      expect(gameStore.selectedAnswers).toEqual([]);
    });
  });

  describe('nextQuestion', () => {
    beforeEach(() => {
      gameStore.startGame();  // <-- ВАЖНО: начинаем игру
    });

    it('increments question index', () => {
      expect(gameStore.currentQuestionIndex).toBe(0);
      gameStore.nextQuestion();
      expect(gameStore.currentQuestionIndex).toBe(1);
    });

    it('clears selected answers', () => {
      gameStore.toggleAnswer(0);
      gameStore.toggleAnswer(1);
      expect(gameStore.selectedAnswers.length).toBe(2);
      
      gameStore.nextQuestion();
      expect(gameStore.selectedAnswers).toEqual([]);
    });

    it('finishes game on last question', () => {
      gameStore.nextQuestion(); // теперь индекс 1 (последний)
      expect(gameStore.isLastQuestion).toBe(true);
      
      gameStore.nextQuestion();
      expect(gameStore.gameStatus).toBe('finished');
    });
  });

  describe('saveCurrentAnswer', () => {
    it('saves current answer to answeredQuestions', () => {
      gameStore.startGame();
      gameStore.toggleAnswer(0);
      gameStore.saveCurrentAnswer();
      
      expect(gameStore.answeredQuestions.length).toBe(1);
      expect(gameStore.answeredQuestions[0].selectedAnswers).toEqual([0]);
      expect(gameStore.answeredQuestions[0].isCorrect).toBe(false);
      expect(gameStore.answeredQuestions[0].pointsEarned).toBe(0);
    });
  });

  describe('updateAnswerResult', () => {
    it('updates last answer with result', () => {
      gameStore.startGame();
      gameStore.toggleAnswer(0);
      gameStore.saveCurrentAnswer();
      
      gameStore.updateAnswerResult(true, 5);
      
      expect(gameStore.answeredQuestions[0].isCorrect).toBe(true);
      expect(gameStore.answeredQuestions[0].pointsEarned).toBe(5);
      expect(gameStore.score).toBe(5);
    });
  });

  describe('progress', () => {
    it('calculates progress correctly', () => {
      // progress считается как ((index + 1) / total) * 100
      expect(gameStore.progress).toBe(50); // (0+1)/2*100 = 50%
      
      gameStore.nextQuestion();
      expect(gameStore.progress).toBe(100); // (1+1)/2*100 = 100%
    });
  });

  describe('computed properties', () => {
    it('currentQuestion returns correct question', () => {
      gameStore.currentQuestionIndex = 1;
      expect(gameStore.currentQuestion?.id).toBe(2);
    });

    it('currentQuestion returns null for invalid index', () => {
      gameStore.currentQuestionIndex = 99;
      expect(gameStore.currentQuestion).toBeNull();
    });

    it('isLastQuestion returns true for last question', () => {
      gameStore.currentQuestionIndex = 1;
      expect(gameStore.isLastQuestion).toBe(true);
    });

    it('isLastQuestion returns false for non-last question', () => {
      gameStore.currentQuestionIndex = 0;
      expect(gameStore.isLastQuestion).toBe(false);
    });
  });
});
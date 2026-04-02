import { prisma } from '../db/client.js';
import { scoringService } from './scoringService.js';

export class SessionService {
  /**
   * Создать новую сессию
   */
  async createSession(userId: string, questionCount: number) {
    const expiresAt = new Date();
    expiresAt.setHours(expiresAt.getHours() + 1); // 1 час

    return await prisma.session.create({
      data: {
        userId,
        status: 'in_progress',
        expiresAt,
      },
    });
  }

  /**
   * Отправить ответ на вопрос
   */
  async submitAnswer(
    sessionId: string,
    questionId: string,
    userAnswer: string | string[]
  ) {
    // Проверяем, что сессия существует и активна
    const session = await prisma.session.findUnique({
      where: { id: sessionId },
    });

    if (!session) {
      throw new Error('Session not found');
    }

    if (session.status !== 'in_progress') {
      throw new Error('Session is not active');
    }

    if (session.expiresAt < new Date()) {
      throw new Error('Session expired');
    }

    // Получаем вопрос
    const question = await prisma.question.findUnique({
      where: { id: questionId },
    });

    if (!question) {
      throw new Error('Question not found');
    }

    // Считаем баллы (только для multiple-select)
    let score: number | null = null;
    let isCorrect: boolean | null = null;

    if (question.type === 'multiple-select') {
      const correctAnswers = question.correctAnswer as string[];
      score = scoringService.scoreMultipleSelect(
        correctAnswers,
        userAnswer as string[]
      );
      isCorrect = score > 0;
    }

    // Сохраняем ответ
    return await prisma.answer.create({
      data: {
        sessionId,
        questionId,
        userAnswer: JSON.stringify(userAnswer),
        score,
        isCorrect,
      },
    });
  }

  /**
   * Завершить сессию
   */
  async submitSession(sessionId: string) {
    return await prisma.$transaction(async (tx) => {
      const session = await tx.session.findUnique({
        where: { id: sessionId },
        include: { answers: true },
      });

      if (!session) {
        throw new Error('Session not found');
      }

      if (session.status !== 'in_progress') {
        throw new Error('Session is already completed');
      }

      // Считаем общий балл
      const totalScore = session.answers
        .filter(a => a.score !== null)
        .reduce((sum, a) => sum + (a.score || 0), 0);

      return await tx.session.update({
        where: { id: sessionId },
        data: {
          status: 'completed',
          score: totalScore,
          completedAt: new Date(),
        },
      });
    });
  }

  /**
   * Получить сессию с ответами
   */
  async getSession(sessionId: string, userId: string) {
    const session = await prisma.session.findUnique({
      where: { id: sessionId },
      include: {
        answers: {
          include: {
            question: true,
          },
        },
      },
    });

    if (!session) {
      throw new Error('Session not found');
    }

    if (session.userId !== userId) {
      throw new Error('Not authorized');
    }

    return session;
  }
}

export const sessionService = new SessionService();

import { Hono } from 'hono';
import { z } from 'zod';
import { requireAdmin } from '../middleware/admin.js';
import { prisma } from '../db/client.js';
import { GradeAnswerSchema } from '../utils/validation.js';

const admin = new Hono();

// Применяем middleware ко всем admin endpoints
admin.use('/*', requireAdmin);

// GET /api/admin/questions - получить все вопросы
admin.get('/questions', async (c) => {
  const questions = await prisma.question.findMany({
    include: {
      category: true,
      _count: {
        select: { answers: true },
      },
    },
    orderBy: { createdAt: 'desc' },
  });

  return c.json({ questions });
});

// POST /api/admin/questions - создать вопрос
admin.post('/questions', async (c) => {
  const body = await c.req.json();
  
  const question = await prisma.question.create({
    data: {
      text: body.text,
      type: body.type,
      categoryId: body.categoryId,
      correctAnswer: body.correctAnswer ? JSON.parse(JSON.stringify(body.correctAnswer)) : null,
      points: body.points || 1,
    },
  });

  return c.json({ question }, 201);
});

// PUT /api/admin/questions/:id - обновить вопрос
admin.put('/questions/:id', async (c) => {
  const id = c.req.param('id');
  const body = await c.req.json();

  const question = await prisma.question.update({
    where: { id },
    data: {
      text: body.text,
      type: body.type,
      categoryId: body.categoryId,
      correctAnswer: body.correctAnswer ? JSON.parse(JSON.stringify(body.correctAnswer)) : null,
      points: body.points,
    },
  });

  return c.json({ question });
});

// DELETE /api/admin/questions/:id - удалить вопрос
admin.delete('/questions/:id', async (c) => {
  const id = c.req.param('id');

  await prisma.question.delete({ where: { id } });

  return c.json({ success: true });
});

// GET /api/admin/answers/pending - получить непроверенные essay ответы
admin.get('/answers/pending', async (c) => {
  const answers = await prisma.answer.findMany({
    where: {
      score: null,
      question: { type: 'essay' },
    },
    include: {
      question: true,
      session: {
        include: {
          user: {
            select: { id: true, name: true, email: true },
          },
        },
      },
    },
    orderBy: { createdAt: 'asc' },
    take: 50,
  });

  return c.json({ answers });
});

// POST /api/admin/answers/:id/grade - оценить essay ответ
admin.post('/answers/:id/grade', async (c) => {
  const id = c.req.param('id');
  const { score } = GradeAnswerSchema.parse(await c.req.json());

  const result = await prisma.$transaction(async (tx) => {
    // Обновляем ответ (без feedback, его нет в схеме)
    const answer = await tx.answer.update({
      where: { id },
      data: { score },
    });

    // Проверяем, все ли ответы в сессии проверены
    const session = await tx.session.findUnique({
      where: { id: answer.sessionId },
      include: { answers: true },
    });

    const allGraded = session!.answers.every(a => a.score !== null);

    if (allGraded) {
      const totalScore = session!.answers.reduce((sum, a) => sum + (a.score || 0), 0);
      await tx.session.update({
        where: { id: answer.sessionId },
        data: { score: totalScore, status: 'completed' },
      });
    }

    return answer;
  });

  return c.json({ answer: result });
});

// GET /api/admin/students/:userId/stats - статистика студента
admin.get('/students/:userId/stats', async (c) => {
  const userId = c.req.param('userId');

  const sessions = await prisma.session.findMany({
    where: { userId },
    select: {
      id: true,
      score: true,
      status: true,
      startedAt: true,
      completedAt: true,
      _count: { select: { answers: true } },
    },
    orderBy: { startedAt: 'desc' },
  });

  const completedSessions = sessions.filter(s => s.status === 'completed');
  const avgScore = completedSessions.length > 0
    ? completedSessions.reduce((sum, s) => sum + (s.score || 0), 0) / completedSessions.length
    : 0;

  return c.json({
    userId,
    totalSessions: sessions.length,
    completedSessions: completedSessions.length,
    averageScore: Math.round(avgScore),
    sessions,
  });
});

export default admin;
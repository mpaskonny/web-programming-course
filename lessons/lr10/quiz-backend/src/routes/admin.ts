import { Hono } from 'hono';
import { requireAdmin } from '../middleware/admin.js';
import { prisma } from '../db/client.js';
import { GradeAnswerSchema } from '../utils/validation.js';

const admin = new Hono();

admin.use('/*', requireAdmin);

// GET /api/admin/questions - пагинация + select
admin.get('/questions', async (c) => {
  const page = parseInt(c.req.query('page') || '1');
  const limit = parseInt(c.req.query('limit') || '20');
  const skip = (page - 1) * limit;

  const [questions, total] = await Promise.all([
    prisma.question.findMany({
      skip,
      take: limit,
      select: {
        id: true,
        text: true,
        type: true,
        points: true,
        category: {
          select: { id: true, name: true, slug: true },
        },
        _count: {
          select: { answers: true },
        },
        createdAt: true,
      },
      orderBy: { createdAt: 'desc' },
    }),
    prisma.question.count(),
  ]);

  return c.json({
    questions,
    pagination: {
      page,
      limit,
      total,
      pages: Math.ceil(total / limit),
    },
  });
});

// POST /api/admin/questions - создать вопрос (без изменений)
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

// PUT /api/admin/questions/:id - обновить вопрос (без изменений)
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

// DELETE /api/admin/questions/:id - удалить вопрос (без изменений)
admin.delete('/questions/:id', async (c) => {
  const id = c.req.param('id');
  await prisma.question.delete({ where: { id } });
  return c.json({ success: true });
});

// GET /api/admin/answers/pending - пагинация + select
admin.get('/answers/pending', async (c) => {
  const page = parseInt(c.req.query('page') || '1');
  const limit = parseInt(c.req.query('limit') || '20');
  const skip = (page - 1) * limit;

  const [answers, total] = await Promise.all([
    prisma.answer.findMany({
      where: {
        score: null,
        question: { type: 'essay' },
      },
      skip,
      take: limit,
      select: {
        id: true,
        userAnswer: true,
        createdAt: true,
        question: {
          select: {
            id: true,
            text: true,
            points: true,
          },
        },
        session: {
          select: {
            id: true,
            user: {
              select: { id: true, name: true, email: true },
            },
          },
        },
      },
      orderBy: { createdAt: 'asc' },
    }),
    prisma.answer.count({
      where: {
        score: null,
        question: { type: 'essay' },
      },
    }),
  ]);

  return c.json({
    answers,
    pagination: {
      page,
      limit,
      total,
      pages: Math.ceil(total / limit),
    },
  });
});

// POST /api/admin/answers/:id/grade - оценить essay (без изменений)
admin.post('/answers/:id/grade', async (c) => {
  const id = c.req.param('id');
  const { score } = GradeAnswerSchema.parse(await c.req.json());

  const result = await prisma.$transaction(async (tx) => {
    const answer = await tx.answer.update({
      where: { id },
      data: { score },
    });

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

// GET /api/admin/students/:userId/stats - оптимизированный запрос
admin.get('/students/:userId/stats', async (c) => {
  const userId = c.req.param('userId');

  const [sessions, summary] = await Promise.all([
    prisma.session.findMany({
      where: { userId },
      select: {
        id: true,
        score: true,
        status: true,
        startedAt: true,
        completedAt: true,
        _count: {
          select: { answers: true },
        },
      },
      orderBy: { startedAt: 'desc' },
      take: 50, // ограничиваем количество
    }),
    prisma.session.aggregate({
      where: {
        userId,
        status: 'completed',
      },
      _avg: { score: true },
      _count: { id: true },
    }),
  ]);

  return c.json({
    userId,
    totalSessions: sessions.length,
    completedSessions: summary._count.id,
    averageScore: Math.round(summary._avg.score || 0),
    sessions,
  });
});

export default admin;
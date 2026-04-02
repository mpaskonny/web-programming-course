import { Hono } from 'hono';
import { jwt } from 'hono/jwt';
import { z } from 'zod';
import { sessionService } from '../services/sessionService.js';
import { CreateSessionSchema, SubmitAnswerSchema } from '../utils/validation.js';

const sessions = new Hono();

const authMiddleware = jwt({
  secret: process.env.JWT_SECRET!,
  alg: 'HS256',
});

sessions.get('/test', (c) => {
  return c.json({ message: 'sessions route works!' });
});

// POST /api/sessions - создать сессию
sessions.post('/', authMiddleware, async (c) => {
  const payload = c.get('jwtPayload') as { userId: string };
  
  try {
    const body = await c.req.json();
    const { questionCount } = CreateSessionSchema.parse(body);
    const session = await sessionService.createSession(payload.userId, questionCount);
    return c.json({ session }, 201);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return c.json({ 
        error: 'Validation failed', 
        details: error.issues.map((e: z.ZodIssue) => ({
          path: e.path.join('.'),
          message: e.message
        }))
      }, 400);
    }
    const message = error instanceof Error ? error.message : 'Unknown error';
    return c.json({ error: message }, 400);
  }
});

// POST /api/sessions/:id/answers - отправить ответ
sessions.post('/:id/answers', authMiddleware, async (c) => {
  const payload = c.get('jwtPayload') as { userId: string };
  const sessionId = c.req.param('id');
  
  try {
    const body = await c.req.json();
    const { questionId, userAnswer } = SubmitAnswerSchema.parse(body);
    const answer = await sessionService.submitAnswer(sessionId, questionId, userAnswer);
    return c.json({ answer }, 201);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return c.json({ 
        error: 'Validation failed', 
        details: error.issues.map((e: z.ZodIssue) => ({
          path: e.path.join('.'),
          message: e.message
        }))
      }, 400);
    }
    const message = error instanceof Error ? error.message : 'Unknown error';
    return c.json({ error: message }, 400);
  }
});

// POST /api/sessions/:id/submit - завершить сессию
sessions.post('/:id/submit', authMiddleware, async (c) => {
  const sessionId = c.req.param('id');

  try {
    const session = await sessionService.submitSession(sessionId);
    return c.json({ session });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error';
    return c.json({ error: message }, 400);
  }
});

// GET /api/sessions/:id - получить сессию
sessions.get('/:id', authMiddleware, async (c) => {
  const payload = c.get('jwtPayload') as { userId: string };
  const sessionId = c.req.param('id');

  try {
    const session = await sessionService.getSession(sessionId, payload.userId);
    return c.json({ session });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error';
    return c.json({ error: message }, 400);
  }
});

export default sessions;
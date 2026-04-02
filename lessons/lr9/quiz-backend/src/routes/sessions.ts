import { Hono } from 'hono';
import { jwt } from 'hono/jwt';
import { sessionService } from '../services/sessionService.js';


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
  const { questionCount = 10 } = await c.req.json();

  try {
    const session = await sessionService.createSession(payload.userId, questionCount);
    return c.json({ session }, 201);
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error';
    return c.json({ error: message }, 400);
  }
});

// POST /api/sessions/:id/answers - отправить ответ
sessions.post('/:id/answers', authMiddleware, async (c) => {
  const payload = c.get('jwtPayload') as { userId: string };
  const sessionId = c.req.param('id');
  const { questionId, userAnswer } = await c.req.json();

  try {
    const answer = await sessionService.submitAnswer(sessionId, questionId, userAnswer);
    return c.json({ answer }, 201);
  } catch (error) {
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
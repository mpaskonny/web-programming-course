import { Hono } from 'hono';
import { sign } from 'hono/jwt';  // <-- встроено в hono
import { z } from 'zod';
import { GitHubCallbackSchema } from '../utils/validation.js';

const auth = new Hono();

auth.post('/github/callback', async (c) => {
  try {
    const body = await c.req.json();
    const { code } = GitHubCallbackSchema.parse(body);

    // Заглушка для тестирования без реального GitHub OAuth
    if (code.startsWith('test_')) {
      // Создаем JWT токен с фиктивными данными пользователя
      const payload = {
        userId: 'mock-id',
        email: 'test@example.com',
        role: 'student',
        exp: Math.floor(Date.now() / 1000) + 60 * 60 * 24 * 7, 
      };
      const token = await sign(payload, process.env.JWT_SECRET!);

      return c.json({
        token,
        user: {
          id: 'mock-id',
          email: 'test@example.com',
          name: 'Test User',
          githubId: code,
        },
      });
    }

    // Реальная реализация GitHub OAuth будет здесь, но для учебных целей мы возвращаем заглушку
    return c.json({ error: 'Real GitHub OAuth not implemented' }, 501);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return c.json({ error: 'Validation failed', details: error.issues }, 400);
    }
    console.error(error);
    return c.json({ error: 'Internal server error' }, 500);
  }
});

export default auth;
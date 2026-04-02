import { Hono } from 'hono';
import { jwt, sign } from 'hono/jwt';
import { z } from 'zod';
import { GitHubCallbackSchema } from '../utils/validation.js';
import { prisma } from '../db/client.js';

const JWT_SECRET = process.env.JWT_SECRET || 'fallback-secret';

type JwtPayload = {
  userId: string;
  email: string;
  role: string;
  exp: number;
};

const auth = new Hono();

// callback - вход пользователя
auth.post('/github/callback', async (c) => {
  try {
    const body = await c.req.json();
    const { code } = GitHubCallbackSchema.parse(body);

    if (code.startsWith('test_') || code === 'admin' ) {
      // UPSERT: ищем по githubId, создаём или обновляем
      const user = await prisma.user.upsert({
        where: { githubId: code },
        update: {
          email: `test_${code}@example.com`,
          name: 'Test User',
        },
        create: {
          email: `test_${code}@example.com`,
          name: 'Test User',
          githubId: code,
        },
      });
      // Генерируем JWT для тестового пользователя
      const payload: JwtPayload = {
        userId: user.id,
        email: user.email,
        role: 'student',
        exp: Math.floor(Date.now() / 1000) + 60 * 60 * 24 * 7,
      };
      const token = await sign(payload, JWT_SECRET, 'HS256');

      return c.json({ token, user });
    }

    return c.json({ error: 'Real GitHub OAuth not implemented' }, 501);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return c.json({ error: 'Validation failed', details: error.issues }, 400);
    }
    console.error(error);
    return c.json({ error: 'Internal server error' }, 500);
  }
});
// get me - получить свои данные
auth.get('/me',
  // проверка токена
  jwt({
    secret: JWT_SECRET,
    alg: 'HS256',
  }),
  async (c) => {
    const payload = c.get('jwtPayload') as JwtPayload; // из токена достаем userid
    // Ищем пользователя по id
    const user = await prisma.user.findUnique({
      where: { id: payload.userId },
    });

    if (!user) {
      return c.json({ error: 'User not found' }, 404);
    }

    return c.json({ user });
  }
);

export default auth;
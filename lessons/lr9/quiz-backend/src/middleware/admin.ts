import type { Context } from 'hono';
import { verify } from 'hono/jwt';
import { prisma } from '../db/client.js';

export async function requireAdmin(c: Context, next: () => Promise<void>) {
  // Получаем токен из заголовка
  const authHeader = c.req.header('Authorization');
  const token = authHeader?.replace('Bearer ', '');

  if (!token) {
    return c.json({ error: 'Unauthorized' }, 401);
  }

  try {
    // Проверяем JWT с помощью verify
    const payload = await verify(token, process.env.JWT_SECRET!, 'HS256');
    const userId = payload.userId as string;

    // Ищем пользователя в БД
    const user = await prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user || user.role !== 'admin') {
      return c.json({ error: 'Forbidden: Admin access required' }, 403);
    }

    // Сохраняем пользователя в контекст
    c.set('user', user);
    await next();
  } catch (error) {
    return c.json({ error: 'Invalid token' }, 401);
  }
}
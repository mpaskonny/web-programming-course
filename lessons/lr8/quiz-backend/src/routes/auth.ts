import { Hono } from 'hono';
import { jwt, sign } from 'hono/jwt';
import { z } from 'zod';
import { GitHubCallbackSchema } from '../utils/validation.js';

type JwtPayload = {
  userId: string;
  email: string;
  role: string;
  exp: number;
};

const auth = new Hono();

// POST /api/auth/github/callback
auth.post('/github/callback', async (c) => {
  try {
    const body = await c.req.json();
    const { code } = GitHubCallbackSchema.parse(body);

    if (code.startsWith('test_')) {
      const payload: JwtPayload = {
        userId: 'mock-id',
        email: 'test@example.com',
        role: 'student',
        exp: Math.floor(Date.now() / 1000) + 60 * 60 * 24 * 7,
      };
      const token = await sign(payload, process.env.JWT_SECRET!, 'HS256');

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

    return c.json({ error: 'Real GitHub OAuth not implemented' }, 501);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return c.json({ error: 'Validation failed', details: error.issues }, 400);
    }
    console.error(error);
    return c.json({ error: 'Internal server error' }, 500);
  }
});

// GET /api/auth/me
auth.get('/me', 
  jwt({
    secret: process.env.JWT_SECRET!,
    alg: 'HS256',
  }),
  (c) => {
    const payload = c.get('jwtPayload') as JwtPayload;
    
    return c.json({
      user: {
        id: payload.userId,
        email: payload.email,
        role: payload.role,
      },
    });
  }
);

export default auth;
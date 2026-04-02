import { describe, it, expect, beforeAll } from 'vitest';
import { app } from '../app.js';

describe('Sessions API (feature)', () => {
  let userToken: string;
  let adminToken: string;
  let sessionId: string;

  beforeAll(async () => {
    // Получаем токен обычного пользователя
    const userRes = await app.request('/api/auth/github/callback', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ code: 'test_user' }),
    });
    const userBody = await userRes.json();
    userToken = userBody.token;

    // Получаем токен админа
    const adminRes = await app.request('/api/auth/github/callback', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ code: 'admin' }),
    });
    const adminBody = await adminRes.json();
    adminToken = adminBody.token;
  });

  describe('POST /api/sessions', () => {
    it('should create a session with valid token', async () => {
      const res = await app.request('/api/sessions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${userToken}`,
        },
        body: JSON.stringify({ questionCount: 5 }),
      });

      expect(res.status).toBe(201);
      const body = await res.json();
      expect(body.session.id).toBeTypeOf('string');
      expect(body.session.status).toBe('in_progress');
      sessionId = body.session.id;
    });

    it('should return 401 when no token provided', async () => {
      const res = await app.request('/api/sessions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ questionCount: 5 }),
      });

      expect(res.status).toBe(401);
    });

    it('should return 401 when invalid token provided', async () => {
      const res = await app.request('/api/sessions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Bearer invalid_token',
        },
        body: JSON.stringify({ questionCount: 5 }),
      });

      expect(res.status).toBe(401);
    });

    it('should return 400 when invalid payload provided', async () => {
      const res = await app.request('/api/sessions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${userToken}`,
        },
        body: JSON.stringify({ questionCount: -5 }),
      });

      expect(res.status).toBe(400);
    });
  });

  describe('GET /api/sessions/:id', () => {
    it('should get session by id', async () => {
      const res = await app.request(`/api/sessions/${sessionId}`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${userToken}`,
        },
      });

      expect(res.status).toBe(200);
      const body = await res.json();
      expect(body.session.id).toBe(sessionId);
    });
  });

  describe('Admin access', () => {
    it('should return 403 when student tries to access admin endpoint', async () => {
      const res = await app.request('/api/admin/questions', {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${userToken}`,
        },
      });

      expect(res.status).toBe(403);
    });

    it('should return 200 when admin accesses admin endpoint', async () => {
      const res = await app.request('/api/admin/questions', {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${adminToken}`,
        },
      });

      expect(res.status).toBe(200);
    });
  });
});
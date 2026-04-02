import { describe, it, expect, beforeAll } from 'vitest';
import { app } from '../app.js';

describe('Sessions API (feature)', () => {
  let userToken: string;
  let sessionId: string;

  beforeAll(async () => {
    // Получаем токен пользователя перед тестами
    const res = await app.request('/api/auth/github/callback', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ code: 'test_user' }),
    });
    const body = await res.json();
    userToken = body.token;
  });

  it('should create a session', async () => {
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
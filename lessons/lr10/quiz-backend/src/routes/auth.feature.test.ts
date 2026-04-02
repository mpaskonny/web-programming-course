import { describe, it, expect } from 'vitest';
import { app } from '../app.js';

describe('Auth API (feature)', () => {
  describe('POST /api/auth/github/callback', () => {
    it('should return token for test_user', async () => {
      const res = await app.request('/api/auth/github/callback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code: 'test_user' }),
      });

      expect(res.status).toBe(200);
      const body = await res.json();
      expect(body.token).toBeTypeOf('string');
      expect(body.user.role).toBe('student');
    });

    it('should return token for admin user', async () => {
      const res = await app.request('/api/auth/github/callback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code: 'admin' }),
      });

      expect(res.status).toBe(200);
      const body = await res.json();
      expect(body.token).toBeTypeOf('string');
      expect(body.user.role).toBe('admin');
    });

    it('should return 400 for invalid payload', async () => {
      const res = await app.request('/api/auth/github/callback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({}),
      });

      expect(res.status).toBe(400);
    });
  });
});
import { Hono } from 'hono';
import authRoutes from './routes/auth.js';
import sessionsRoutes from './routes/sessions.js';
import adminRoutes from './routes/admin.js';

export const app = new Hono();

app.get('/health', (c) => {
  return c.json({ status: 'ok' });
});

app.route('/api/auth', authRoutes);
app.route('/api/sessions', sessionsRoutes);
app.route('/api/admin', adminRoutes);
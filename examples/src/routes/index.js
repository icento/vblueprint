// Route wiring. Implements REQ-a1b2-01 (protect the protected routes).
import { apiKeyAuth } from '../middleware/auth.js';

export function registerRoutes(app, store) {
  const requireKey = apiKeyAuth(store);

  // Public/unauthenticated.
  app.get('/health', (req, res) => res.json({ ok: true }));

  // Protected — auth middleware runs first.
  app.get('/api/things', requireKey, (req, res) => res.json({ things: [] }));
  app.post('/api/things', requireKey, (req, res) => res.status(201).json({ id: 'new' }));
}

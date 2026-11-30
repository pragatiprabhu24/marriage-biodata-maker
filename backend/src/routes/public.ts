import { Router } from 'express';
import { LANGUAGES, PLANS, TEMPLATES } from '@vivahcraft/shared';

export const publicRouter = Router();

/**
 * Liveness check. `yourIp` is the address the API sees for the caller (used for rate limiting);
 * after deploying, it should match your real public IP. If it shows a proxy address, adjust TRUST_PROXY.
 */
publicRouter.get('/health', (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  res.json({ data: { status: 'ok', yourIp: req.ip } });
});

publicRouter.get('/templates', (_req, res) => {
  res.json({ data: TEMPLATES });
});

publicRouter.get('/templates/:id', (req, res) => {
  const template = TEMPLATES.find((t) => t.id === req.params.id);
  if (!template) {
    res.status(404).json({ error: { message: 'Template not found' } });
    return;
  }
  res.json({ data: template });
});

publicRouter.get('/plans', (_req, res) => {
  res.json({ data: PLANS });
});

publicRouter.get('/languages', (_req, res) => {
  res.json({ data: LANGUAGES });
});

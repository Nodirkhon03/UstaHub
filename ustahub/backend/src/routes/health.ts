import { Router } from 'express';

export const healthRouter = Router();

healthRouter.get('/', (_req, res) => {
  res.json({
    service: 'ustahub-backend',
    status: 'ok',
  });
});


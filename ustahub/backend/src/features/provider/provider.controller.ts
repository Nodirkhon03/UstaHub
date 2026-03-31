import type { Request, Response } from 'express';

import { getProviderDashboard } from './provider.service.js';

export async function getProviderDashboardHandler(req: Request, res: Response) {
  const dashboard = await getProviderDashboard(req.user!.id);

  return res.status(200).json(dashboard);
}


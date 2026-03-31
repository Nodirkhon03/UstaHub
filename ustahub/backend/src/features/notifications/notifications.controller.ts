import type { Request, Response } from 'express';

import { markNotificationsReadSchema } from './notifications.schema.js';
import { listNotificationsForUser, markNotificationsRead } from './notifications.service.js';

export async function listNotificationsHandler(req: Request, res: Response) {
  const notifications = await listNotificationsForUser(req.user!.id);

  return res.status(200).json(notifications);
}

export async function markNotificationsReadHandler(req: Request, res: Response) {
  const payload = markNotificationsReadSchema.parse(req.body ?? {});
  const notifications = await markNotificationsRead(req.user!.id, payload.notificationIds);

  return res.status(200).json(notifications);
}

import { Router } from 'express';

import { asyncHandler } from '../../utils/async-handler.js';
import { authenticateUser } from '../auth/auth.middleware.js';

import { listNotificationsHandler, markNotificationsReadHandler } from './notifications.controller.js';

export const notificationsRouter = Router();

notificationsRouter.get('/', authenticateUser, asyncHandler(listNotificationsHandler));
notificationsRouter.patch('/read', authenticateUser, asyncHandler(markNotificationsReadHandler));

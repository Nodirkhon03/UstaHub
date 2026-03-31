import { Router } from 'express';

import { asyncHandler } from '../../utils/async-handler.js';
import { authenticateUser, requireAdmin } from '../auth/auth.middleware.js';

import {
  deleteAdminJobHandler,
  deleteAdminReviewHandler,
  listAdminJobsHandler,
  listAdminUsersHandler,
  suspendAdminUserHandler,
} from './admin.controller.js';

export const adminRouter = Router();

adminRouter.use(authenticateUser, requireAdmin);

adminRouter.get('/users', asyncHandler(listAdminUsersHandler));
adminRouter.get('/jobs', asyncHandler(listAdminJobsHandler));
adminRouter.delete('/jobs/:id', asyncHandler(deleteAdminJobHandler));
adminRouter.delete('/reviews/:id', asyncHandler(deleteAdminReviewHandler));
adminRouter.patch('/users/:id/suspend', asyncHandler(suspendAdminUserHandler));

import { Router } from 'express';

import { asyncHandler } from '../../utils/async-handler.js';
import { authenticateUser, requireCustomer, requireProvider } from '../auth/auth.middleware.js';

import {
  completeJobHandler,
  createJobHandler,
  getJobByIdHandler,
  listJobOffersHandler,
  listJobsHandler,
  listMyJobsHandler,
  listRecommendedProvidersHandler,
  listRecommendedJobsHandler,
  notifyRecommendedProvidersHandler,
} from './jobs.controller.js';

export const jobsRouter = Router();

jobsRouter.get('/', asyncHandler(listJobsHandler));
jobsRouter.get('/my-jobs', authenticateUser, requireCustomer, asyncHandler(listMyJobsHandler));
jobsRouter.get('/recommended', authenticateUser, requireProvider, asyncHandler(listRecommendedJobsHandler));
jobsRouter.get('/:id/recommended-providers', authenticateUser, requireCustomer, asyncHandler(listRecommendedProvidersHandler));
jobsRouter.get('/:id/offers', authenticateUser, asyncHandler(listJobOffersHandler));
jobsRouter.get('/:id', asyncHandler(getJobByIdHandler));
jobsRouter.post('/', authenticateUser, requireCustomer, asyncHandler(createJobHandler));
jobsRouter.post('/:id/notify-providers', authenticateUser, requireCustomer, asyncHandler(notifyRecommendedProvidersHandler));
jobsRouter.patch('/:id/complete', authenticateUser, requireCustomer, asyncHandler(completeJobHandler));

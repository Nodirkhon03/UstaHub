import { Router } from 'express';

import { asyncHandler } from '../../utils/async-handler.js';
import { authenticateUser, requireProvider } from '../auth/auth.middleware.js';

import { getProviderDashboardHandler } from './provider.controller.js';

export const providerRouter = Router();

providerRouter.get('/dashboard', authenticateUser, requireProvider, asyncHandler(getProviderDashboardHandler));

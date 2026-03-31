import { Router } from 'express';

import { asyncHandler } from '../../utils/async-handler.js';
import { authenticateUser, requireCustomer } from '../auth/auth.middleware.js';

import { createReviewHandler } from './reviews.controller.js';

export const reviewsRouter = Router();

reviewsRouter.post('/', authenticateUser, requireCustomer, asyncHandler(createReviewHandler));

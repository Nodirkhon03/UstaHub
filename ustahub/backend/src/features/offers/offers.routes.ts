import { Router } from 'express';

import { asyncHandler } from '../../utils/async-handler.js';
import { authenticateUser, requireCustomer, requireProvider } from '../auth/auth.middleware.js';

import { acceptOfferHandler, createOfferHandler } from './offers.controller.js';

export const offersRouter = Router();

offersRouter.post('/', authenticateUser, requireProvider, asyncHandler(createOfferHandler));
offersRouter.patch('/:id/accept', authenticateUser, requireCustomer, asyncHandler(acceptOfferHandler));

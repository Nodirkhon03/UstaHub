import { Router } from 'express';

import { asyncHandler } from '../../utils/async-handler.js';

import { login, me, register } from './auth.controller.js';
import { authenticateUser } from './auth.middleware.js';

export const authRouter = Router();

authRouter.post('/register', asyncHandler(register));
authRouter.post('/login', asyncHandler(login));
authRouter.get('/me', authenticateUser, asyncHandler(me));

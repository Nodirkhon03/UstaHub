import { Router } from 'express';

import { asyncHandler } from '../../utils/async-handler.js';
import { authenticateUser } from '../auth/auth.middleware.js';

import { listChatMessagesHandler, listChatsHandler } from './chat.controller.js';

export const chatsRouter = Router();
export const chatRouter = Router();

chatsRouter.get('/', authenticateUser, asyncHandler(listChatsHandler));
chatRouter.get('/:jobId', authenticateUser, asyncHandler(listChatMessagesHandler));


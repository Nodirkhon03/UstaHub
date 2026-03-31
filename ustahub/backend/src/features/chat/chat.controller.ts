import type { Request, Response } from 'express';

import { chatJobIdSchema } from './chat.schema.js';
import { listChatsForUser, listMessagesForJob } from './chat.service.js';

export async function listChatsHandler(req: Request, res: Response) {
  const chats = await listChatsForUser(req.user!.id);

  return res.status(200).json(chats);
}

export async function listChatMessagesHandler(req: Request, res: Response) {
  const { jobId } = chatJobIdSchema.parse(req.params);
  const messages = await listMessagesForJob(jobId, req.user!.id);

  return res.status(200).json(messages);
}


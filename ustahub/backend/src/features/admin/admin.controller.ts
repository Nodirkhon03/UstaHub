import type { Request, Response } from 'express';

import { adminJobIdSchema, adminReviewIdSchema, adminUserIdSchema } from './admin.schema.js';
import {
  deleteAdminJob,
  deleteAdminReview,
  listAdminJobs,
  listAdminUsers,
  suspendAdminUser,
} from './admin.service.js';

export async function listAdminUsersHandler(_req: Request, res: Response) {
  const users = await listAdminUsers();

  return res.status(200).json(users);
}

export async function listAdminJobsHandler(_req: Request, res: Response) {
  const jobs = await listAdminJobs();

  return res.status(200).json(jobs);
}

export async function deleteAdminJobHandler(req: Request, res: Response) {
  const { id } = adminJobIdSchema.parse(req.params);
  const result = await deleteAdminJob(id);

  return res.status(200).json(result);
}

export async function deleteAdminReviewHandler(req: Request, res: Response) {
  const { id } = adminReviewIdSchema.parse(req.params);
  const result = await deleteAdminReview(id);

  return res.status(200).json(result);
}

export async function suspendAdminUserHandler(req: Request, res: Response) {
  const { id } = adminUserIdSchema.parse(req.params);
  const user = await suspendAdminUser(id, req.user!.id);

  return res.status(200).json({ user });
}

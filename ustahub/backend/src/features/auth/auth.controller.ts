import type { Request, Response } from 'express';

import { loginSchema, registerSchema } from './auth.schema.js';
import { getCurrentUser, loginUser, registerUser } from './auth.service.js';

export async function register(req: Request, res: Response) {
  const input = registerSchema.parse(req.body);
  const result = await registerUser(input);

  return res.status(201).json(result);
}

export async function login(req: Request, res: Response) {
  const input = loginSchema.parse(req.body);
  const result = await loginUser(input);

  return res.status(200).json(result);
}

export async function me(req: Request, res: Response) {
  const user = await getCurrentUser(req.user!.id);

  return res.status(200).json({ user });
}


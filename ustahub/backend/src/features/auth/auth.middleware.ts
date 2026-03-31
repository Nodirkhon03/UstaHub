import { UserRole } from '@prisma/client';
import type { NextFunction, Request, Response } from 'express';

import { AppError } from '../../utils/http.js';

import { getAuthenticatedUserFromToken } from './auth.service.js';

function extractBearerToken(req: Request) {
  const authHeader = req.headers.authorization;

  if (!authHeader?.startsWith('Bearer ')) {
    throw new AppError('Authorization token is required', 401);
  }

  return authHeader.slice('Bearer '.length).trim();
}

export async function authenticateUser(req: Request, _res: Response, next: NextFunction) {
  const token = extractBearerToken(req);
  const user = await getAuthenticatedUserFromToken(token);

  req.user = {
    id: user.id,
    role: user.role,
    email: user.email,
  };

  next();
}

function requireRole(role: UserRole) {
  return (req: Request, _res: Response, next: NextFunction) => {
    if (!req.user) {
      throw new AppError('Authentication is required', 401);
    }

    if (req.user.role !== role) {
      throw new AppError('Forbidden', 403);
    }

    next();
  };
}

export const requireAdmin = requireRole(UserRole.ADMIN);
export const requireCustomer = requireRole(UserRole.CUSTOMER);
export const requireProvider = requireRole(UserRole.PROVIDER);

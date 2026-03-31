import type { User, UserRole } from '@prisma/client';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import type { SignOptions } from 'jsonwebtoken';

import { env } from '../../config/env.js';
import { prisma } from '../../config/prisma.js';
import { AppError } from '../../utils/http.js';

const SALT_ROUNDS = 12;

type SafeUser = Omit<User, 'passwordHash'>;

type AuthPayload = {
  sub: string;
  role: UserRole;
  email: string;
};

function toSafeUser(user: User): SafeUser {
  const safeUser = { ...user };
  delete (safeUser as Partial<User>).passwordHash;
  return safeUser as SafeUser;
}

function assertUserIsActive(user: { suspendedAt: Date | null }) {
  if (user.suspendedAt) {
    throw new AppError('This account has been suspended', 403);
  }
}

export async function registerUser(input: {
  name: string;
  phone: string;
  email: string;
  password: string;
  role: UserRole;
}) {
  if (input.role === 'ADMIN') {
    throw new AppError('Admin accounts cannot be created through public registration', 403);
  }

  const existingUser = await prisma.user.findFirst({
    where: {
      OR: [{ email: input.email }, { phone: input.phone }],
    },
  });

  if (existingUser) {
    throw new AppError('User with this email or phone already exists', 409);
  }

  const passwordHash = await bcrypt.hash(input.password, SALT_ROUNDS);

  const user = await prisma.user.create({
    data: {
      name: input.name,
      phone: input.phone,
      email: input.email,
      passwordHash,
      role: input.role,
    },
  });

  const token = createToken(user);

  return {
    token,
    user: toSafeUser(user),
  };
}

export async function loginUser(input: { email: string; password: string }) {
  const user = await prisma.user.findUnique({
    where: { email: input.email },
  });

  if (!user) {
    throw new AppError('Invalid email or password', 401);
  }

  assertUserIsActive(user);

  const isPasswordValid = await bcrypt.compare(input.password, user.passwordHash);

  if (!isPasswordValid) {
    throw new AppError('Invalid email or password', 401);
  }

  return {
    token: createToken(user),
    user: toSafeUser(user),
  };
}

export async function getCurrentUser(userId: string) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
  });

  if (!user) {
    throw new AppError('User not found', 404);
  }

  assertUserIsActive(user);

  return toSafeUser(user);
}

export async function getAuthenticatedUserFromToken(token: string) {
  const payload = verifyToken(token);
  const user = await prisma.user.findUnique({
    where: { id: payload.sub },
  });

  if (!user) {
    throw new AppError('User not found', 404);
  }

  assertUserIsActive(user);

  return user;
}

export function createToken(user: Pick<User, 'id' | 'role' | 'email'>) {
  const payload: AuthPayload = {
    sub: user.id,
    role: user.role,
    email: user.email,
  };

  return jwt.sign(payload, env.JWT_SECRET, {
    expiresIn: env.JWT_EXPIRES_IN as SignOptions['expiresIn'],
  });
}

export function verifyToken(token: string) {
  try {
    return jwt.verify(token, env.JWT_SECRET) as AuthPayload;
  } catch {
    throw new AppError('Invalid or expired token', 401);
  }
}

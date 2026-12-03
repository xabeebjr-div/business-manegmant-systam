import type { RequestHandler, Response } from 'express';
import jwt from 'jsonwebtoken';
import type { Role, SafeUser } from '@mba/shared';
import { config } from '../config';
import { AppError } from '../errors';
import { repositories } from '../repositories';
import { toSafeUser } from '../services/authService';
import { asyncHandler } from '../utils/asyncHandler';

export const currentUser = (res: Response): SafeUser => res.locals.user as SafeUser;

export const authenticate: RequestHandler = asyncHandler(async (req, res, next) => {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) {
    throw new AppError(401, 'UNAUTHENTICATED', 'Authentication required');
  }
  let subject: string | undefined;
  try {
    const payload = jwt.verify(header.slice(7), config.jwtSecret);
    subject = typeof payload === 'object' ? payload.sub : undefined;
  } catch {
    throw new AppError(401, 'INVALID_TOKEN', 'Invalid or expired token');
  }
  const user = subject ? await repositories.users.findById(subject) : undefined;
  if (!user) throw new AppError(401, 'INVALID_TOKEN', 'User no longer exists');
  res.locals.user = toSafeUser(user);
  next();
});

export const requireRole =
  (...roles: Role[]): RequestHandler =>
  (_req, res, next) => {
    if (!roles.includes(currentUser(res).role)) {
      return next(new AppError(403, 'FORBIDDEN', 'You do not have permission to do this'));
    }
    next();
  };

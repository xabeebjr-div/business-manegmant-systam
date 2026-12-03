import { Router } from 'express';
import { loginSchema, registerSchema } from '@mba/shared';
import { authenticate, currentUser } from '../middleware/auth';
import { authService } from '../services/authService';
import { asyncHandler } from '../utils/asyncHandler';

export const authRoutes = Router();

authRoutes.post(
  '/register',
  asyncHandler(async (req, res) => {
    const result = await authService.register(registerSchema.parse(req.body));
    res.status(201).json({ data: result });
  }),
);

authRoutes.post(
  '/login',
  asyncHandler(async (req, res) => {
    res.json({ data: await authService.login(loginSchema.parse(req.body)) });
  }),
);

authRoutes.get('/me', authenticate, (_req, res) => {
  res.json({ data: currentUser(res) });
});

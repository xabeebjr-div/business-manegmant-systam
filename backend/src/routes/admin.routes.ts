import { Router } from 'express';
import { auditQuerySchema, updateUserRoleSchema } from '@mba/shared';
import { currentUser } from '../middleware/auth';
import { auditService } from '../services/auditService';
import { userService } from '../services/userService';
import { asyncHandler } from '../utils/asyncHandler';

/** Mounted behind authenticate + requireRole('admin'). */
export const auditRoutes = Router();
auditRoutes.get(
  '/',
  asyncHandler(async (req, res) => {
    const { limit } = auditQuerySchema.parse(req.query);
    res.json({ data: await auditService.list(limit) });
  }),
);

export const userRoutes = Router();
userRoutes.get('/', asyncHandler(async (_req, res) => res.json({ data: await userService.list() })));
userRoutes.patch(
  '/:id/role',
  asyncHandler(async (req, res) => {
    const { role } = updateUserRoleSchema.parse(req.body);
    res.json({ data: await userService.updateRole(req.params.id, role, currentUser(res).id) });
  }),
);

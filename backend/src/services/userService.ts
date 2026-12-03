import type { Role, SafeUser } from '@mba/shared';
import { AppError, notFound } from '../errors';
import { repositories } from '../repositories';
import { auditService } from './auditService';
import { toSafeUser } from './authService';

export const userService = {
  async list(): Promise<SafeUser[]> {
    const users = await repositories.users.findAll();
    return users.sort((a, b) => a.createdAt.localeCompare(b.createdAt)).map(toSafeUser);
  },

  async updateRole(id: string, role: Role, actorId: string): Promise<SafeUser> {
    const user = await repositories.users.findById(id);
    if (!user) throw notFound('User');
    if (user.role === 'admin' && role !== 'admin') {
      const admins = (await repositories.users.findAll()).filter((u) => u.role === 'admin');
      if (admins.length <= 1) throw new AppError(409, 'LAST_ADMIN', 'There must be at least one admin');
    }
    const updated = await repositories.users.update(id, { role });
    await auditService.record(actorId, 'update', 'user', id);
    return toSafeUser(updated!);
  },
};

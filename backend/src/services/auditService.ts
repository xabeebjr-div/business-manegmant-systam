import type { AuditAction, AuditEntity } from '@mba/shared';
import { repositories } from '../repositories';

export const auditService = {
  record(userId: string, action: AuditAction, entity: AuditEntity, entityId: string) {
    return repositories.auditLogs.create({ userId, action, entity, entityId });
  },
  async list(limit: number) {
    return (await repositories.auditLogs.findAll()).slice(0, limit);
  },
};

import prisma from '../prisma';

export interface CreateAuditLogParams {
  churchId: string;
  userId?: string;
  userEmail?: string;
  action: string;
  entity: string;
  entityId?: string;
  ipAddress?: string;
  details?: Record<string, any>;
}

export async function recordAuditLog(params: CreateAuditLogParams): Promise<void> {
  try {
    await prisma.auditLog.create({
      data: {
        churchId: params.churchId,
        userId: params.userId,
        userEmail: params.userEmail,
        action: params.action,
        entity: params.entity,
        entityId: params.entityId,
        ipAddress: params.ipAddress,
        detailsJson: params.details ? JSON.stringify(params.details) : undefined,
      },
    });
  } catch (error) {
    console.error('Failed to record audit log:', error);
  }
}

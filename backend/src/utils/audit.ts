import { Request } from 'express';
import { AuditLog } from '../models/AuditLog.js';

interface RecordAuditInput {
  req?: Request;
  actorId?: string;
  actorEmail?: string;
  actorRole?: string;
  action: string;
  entityType: string;
  entityId?: string;
  summary: string;
  metadata?: Record<string, unknown>;
}

export async function recordAuditLog(input: RecordAuditInput): Promise<void> {
  try {
    await AuditLog.create({
      actor: input.actorId || input.req?.user?.id,
      actorEmail: input.actorEmail || input.req?.user?.email || 'system',
      actorRole: input.actorRole || input.req?.user?.role || 'system',
      action: input.action,
      entityType: input.entityType,
      entityId: input.entityId,
      summary: input.summary,
      metadata: input.metadata || {},
      ipAddress: input.req?.ip,
      userAgent: input.req?.headers['user-agent']?.slice(0, 200),
    });
  } catch (err) {
    console.error('Audit log write failed:', err instanceof Error ? err.message : err);
  }
}

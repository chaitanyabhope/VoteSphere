import { adminDb, serverTimestamp } from './firebase';

export interface AuditEntryInput {
  action: string;
  actorUID: string;
  targetType: string;
  targetId: string;
  summary?: string;
}

/**
 * Writes an append-only audit log entry.
 * NEVER pass OTPs, credentials, plaintext access codes, or ballot choices here.
 */
export async function writeAuditLog(entry: AuditEntryInput): Promise<void> {
  await adminDb.collection('auditLogs').add({
    action: entry.action.slice(0, 80),
    actorUID: entry.actorUID.slice(0, 128),
    targetType: entry.targetType.slice(0, 60),
    targetId: entry.targetId.slice(0, 128),
    summary: (entry.summary ?? '').slice(0, 300),
    createdAt: serverTimestamp(),
  });
}

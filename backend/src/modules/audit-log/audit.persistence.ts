import { randomUUID } from "crypto";
import { auditLog } from "../../lib/schema";

export type AuditWriter = { insert: (table: typeof auditLog) => any };

export type AuditEvent = {
  actorId: string;
  actorName: string;
  actorRole: string;
  actionType: string;
  action: string;
  target: string;
  ipAddress: string | undefined;
};

export async function writeAuditEvent(source: AuditWriter, event: AuditEvent) {
  return source.insert(auditLog).values({
    id: randomUUID(),
    ...event,
    createdAt: new Date(),
  });
}

export async function writeAuditEventBestEffort(
  source: AuditWriter,
  event: AuditEvent,
) {
  try {
    await writeAuditEvent(source, event);
  } catch {
    console.error("Audit event persistence failed", {
      actionType: event.actionType,
    });
  }
}

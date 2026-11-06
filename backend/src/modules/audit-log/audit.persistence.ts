import { randomUUID } from "crypto";
import { auditLog } from "../../lib/schema";

export type AuditWriter = { insert: (table: typeof auditLog) => any };

type AuditFacts = {
  actorId: string;
  actorName: string;
  actorRole: string;
  target: string;
  ipAddress: string | undefined;
};

export type AuditEvent = AuditFacts & (
  | { kind: "role_changed"; newRole: "user" | "moderator" | "admin" }
  | { kind: "user_banned"; reason: string }
  | { kind: "user_unbanned" }
  | { kind: "user_removed" }
  | { kind: "quarantine_retried" }
  | { kind: "quarantine_rejected" }
  | { kind: "support_ticket_status_changed"; from: string; to: string }
  | { kind: "kiosk_added" }
  | { kind: "kiosk_updated" }
  | { kind: "kiosk_retired" }
  | { kind: "redemption_rejected" }
);

function persistedEvent(event: AuditEvent) {
  switch (event.kind) {
    case "role_changed": return { actionType: "update", action: `Changed role to ${event.newRole}` };
    case "user_banned": return { actionType: "update", action: `Banned user (${event.reason})` };
    case "user_unbanned": return { actionType: "update", action: "Unbanned user" };
    case "user_removed": return { actionType: "delete", action: "Removed user" };
    case "quarantine_retried": return { actionType: "kiosk_quarantine", action: "retry" };
    case "quarantine_rejected": return { actionType: "kiosk_quarantine", action: "reject" };
    case "support_ticket_status_changed": return { actionType: "update", action: `Changed support ticket status from ${event.from} to ${event.to}` };
    case "kiosk_added": return { actionType: "update", action: "Added kiosk" };
    case "kiosk_updated": return { actionType: "update", action: "Edited kiosk" };
    case "kiosk_retired": return { actionType: "delete", action: "Retired kiosk" };
    case "redemption_rejected": return { actionType: "update", action: "Rejected redemption" };
  }
}

export async function writeAuditEvent(source: AuditWriter, event: AuditEvent) {
  const facts = {
    actorId: event.actorId,
    actorName: event.actorName,
    actorRole: event.actorRole,
    target: event.target,
    ipAddress: event.ipAddress,
  };

  return source.insert(auditLog).values({
    id: randomUUID(),
    ...facts,
    ...persistedEvent(event),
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
      kind: event.kind,
    });
  }
}

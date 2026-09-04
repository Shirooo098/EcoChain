import { beforeEach, describe, expect, it, vi } from "vitest";

const db = vi.hoisted(() => ({ select: vi.fn() }));
const drizzleFns = vi.hoisted(() => ({ ilike: vi.fn(), eq: vi.fn(), or: vi.fn(), and: vi.fn() }));
vi.mock("../../lib/db", () => ({ db }));
vi.mock("drizzle-orm", async (importOriginal) => {
  const actual = await importOriginal<any>();
  return {
    ...actual,
    ilike: (...args: any[]) => { drizzleFns.ilike(...args); return actual.ilike(...args); },
    eq: (...args: any[]) => { drizzleFns.eq(...args); return actual.eq(...args); },
    or: (...args: any[]) => { drizzleFns.or(...args); return actual.or(...args); },
    and: (...args: any[]) => { drizzleFns.and(...args); return actual.and(...args); },
  };
});

import { getAuditLog } from "./audit.controller";

const response = () => ({ status: vi.fn().mockReturnThis(), json: vi.fn() });

describe("audit log query contract", () => {
  beforeEach(() => Object.values(drizzleFns).forEach((spy) => spy.mockClear()));

  it("fetches one extra row with stable ordering and redacts moderator IPs", async () => {
    const rows = [
      { id: "b", actorId: "a", actorName: "Alice", actorRole: "moderator", actionType: "update", action: "Banned user", target: "Bob", ipAddress: "10.0.0.1", createdAt: new Date("2026-01-02") },
      { id: "a", actorId: "a", actorName: "Alice", actorRole: "moderator", actionType: "update", action: "Banned user", target: "Bob", ipAddress: "10.0.0.2", createdAt: new Date("2026-01-02") },
      { id: "0", actorId: "a", actorName: "Alice", actorRole: "moderator", actionType: "update", action: "Banned user", target: "Bob", ipAddress: "10.0.0.3", createdAt: new Date("2026-01-01") },
    ];
    const chain = { from: vi.fn().mockReturnThis(), where: vi.fn().mockReturnThis(), orderBy: vi.fn().mockReturnThis(), limit: vi.fn().mockReturnThis(), offset: vi.fn().mockResolvedValue(rows) };
    db.select.mockReturnValue(chain);
    const res = response();
    await getAuditLog({ query: { limit: "2", offset: "2", search: "bob", actionType: "update", role: "moderator" }, user: { role: "moderator" } } as any, res as any);
    expect(chain.limit).toHaveBeenCalledWith(3);
    expect(chain.offset).toHaveBeenCalledWith(2);
    expect(chain.orderBy).toHaveBeenCalledWith(expect.anything(), expect.anything());
    expect(drizzleFns.ilike).toHaveBeenCalledTimes(3);
    expect(drizzleFns.ilike).toHaveBeenNthCalledWith(1, expect.anything(), "%bob%");
    expect(drizzleFns.eq).toHaveBeenCalledWith(expect.anything(), "update");
    expect(drizzleFns.eq).toHaveBeenCalledWith(expect.anything(), "moderator");
    expect(drizzleFns.or).toHaveBeenCalledTimes(1);
    expect(drizzleFns.or.mock.calls[0]).toHaveLength(3);
    expect(drizzleFns.and).toHaveBeenCalledTimes(1);
    expect(drizzleFns.and.mock.calls[0]).toHaveLength(3);
    expect(res.json).toHaveBeenCalledWith(expect.objectContaining({ hasMore: true, entries: expect.arrayContaining([expect.objectContaining({ ipAddress: null })]) }));
  });

  it("passes the stored IP to admins and reports no next page", async () => {
    const row = { id: "a", actorId: "a", actorName: "Alice", actorRole: "admin", actionType: "delete", action: "Removed user", target: "Bob", ipAddress: "10.0.0.1", createdAt: new Date("2026-01-02") };
    const chain = { from: vi.fn().mockReturnThis(), where: vi.fn().mockReturnThis(), orderBy: vi.fn().mockReturnThis(), limit: vi.fn().mockReturnThis(), offset: vi.fn().mockResolvedValue([row]) };
    db.select.mockReturnValue(chain);
    const res = response();
    await getAuditLog({ query: { limit: "2" }, user: { role: "admin" } } as any, res as any);
    expect(res.json).toHaveBeenCalledWith(expect.objectContaining({ hasMore: false, entries: [expect.objectContaining({ ipAddress: "10.0.0.1" })] }));
  });

  it.each([
    { limit: "0" },
    { limit: "101" },
    { offset: "-1" },
    { offset: "1000001" },
    { offset: "999999999999999999999999" },
    { limit: "" },
    { limit: " 1" },
    { limit: "+1" },
    { limit: "01" },
    { limit: "1.0" },
    { limit: "1e1" },
    { unsupported: "x" },
    { actionType: "unknown" },
    { role: "user" },
    { actionType: ["update", "delete"] },
  ])("rejects invalid query %j", async (query) => {
    db.select.mockClear();
    const res = response();
    await getAuditLog({ query, user: { role: "admin" } } as any, res as any);
    expect(res.status).toHaveBeenCalledWith(400);
    expect(db.select).not.toHaveBeenCalled();
  });
});

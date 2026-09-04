import { beforeEach, describe, expect, it, vi } from "vitest";

const seams = vi.hoisted(() => ({
  rows: [] as Array<{ role: string | null; name?: string }>,
  banUser: vi.fn(),
  unbanUser: vi.fn(),
  setRole: vi.fn(),
  revokeUserSessions: vi.fn(),
  removeUser: vi.fn(),
  insert: vi.fn(),
  auditValues: [] as any[],
}));

vi.mock("../../lib/db", () => ({
  db: {
    select: () => ({
      from: () => ({
        where: () => ({ limit: async () => seams.rows }),
      }),
    }),
    insert: (...args: any[]) => seams.insert(...args),
  },
}));
vi.mock("../../lib/auth", () => ({
  auth: { api: { banUser: seams.banUser, unbanUser: seams.unbanUser, setRole: seams.setRole, revokeUserSessions: seams.revokeUserSessions, removeUser: seams.removeUser } },
}));

import { executeGovernanceAction, removeUser, updateBanStatus } from "./admin.controller";

const response = () => ({
  status: vi.fn().mockReturnThis(),
  json: vi.fn().mockReturnThis(),
});

describe("updateBanStatus moderator target policy", () => {
  beforeEach(() => {
    seams.rows = [{ role: "user", name: "Target" }];
    seams.banUser.mockReset();
    seams.unbanUser.mockReset();
    seams.setRole.mockReset();
    seams.revokeUserSessions.mockReset();
    seams.removeUser.mockReset();
    seams.insert.mockReset();
    seams.auditValues = [];
    seams.insert.mockReturnValue({ values: (value: any) => { seams.auditValues.push(value); return Promise.resolve(); } });
  });

  it("rejects moderators targeting admins or moderators", async () => {
    seams.rows = [{ role: "admin" }];
    const res = response();
    await updateBanStatus({ user: { role: "moderator" }, params: { userId: "admin-1" }, body: { banned: true, banReason: "spam" }, headers: {} } as any, res as any);
    expect(res.status).toHaveBeenCalledWith(403);
    expect(seams.banUser).not.toHaveBeenCalled();
  });

  it("allows moderators to ban ordinary users", async () => {
    const res = response();
    await updateBanStatus({ user: { role: "moderator" }, params: { userId: "user-1" }, body: { banned: true, banReason: "spam" }, headers: {} } as any, res as any);
    expect(seams.banUser).toHaveBeenCalled();
    expect(res.json).toHaveBeenCalledWith(expect.objectContaining({ success: true, banned: true }));
  });

  it("records a trusted event after a successful role change", async () => {
    const res = response();
    await executeGovernanceAction({ user: { id: "actor", name: "Admin", role: "admin" }, params: { userId: "user-1" }, body: { newRole: "moderator" }, headers: {} } as any, res as any);
    expect(seams.auditValues).toHaveLength(1);
    expect(seams.auditValues[0]).toMatchObject({ actorId: "actor", actorName: "Admin", actorRole: "admin", actionType: "update", action: "Changed role to moderator", target: "Target" });
    expect(seams.revokeUserSessions.mock.invocationCallOrder[0]).toBeLessThan(seams.setRole.mock.invocationCallOrder[0]);
  });

  it("does not set a role or audit when revocation fails", async () => {
    seams.revokeUserSessions.mockRejectedValue(new Error("revoke failure"));
    const res = response();
    await executeGovernanceAction({ user: { id: "actor", name: "Admin", role: "admin" }, params: { userId: "user-1" }, body: { newRole: "moderator" }, headers: {} } as any, res as any);
    expect(seams.setRole).not.toHaveBeenCalled();
    expect(seams.auditValues).toHaveLength(0);
  });

  it("does not audit when role assignment fails", async () => {
    seams.setRole.mockRejectedValue(new Error("set role failure"));
    const res = response();
    await executeGovernanceAction({ user: { id: "actor", name: "Admin", role: "admin" }, params: { userId: "user-1" }, body: { newRole: "moderator" }, headers: {} } as any, res as any);
    expect(seams.auditValues).toHaveLength(0);
  });

  it.each([
    [{ banned: true, banReason: "spam" }, "Banned user (spam)"],
    [{ banned: false }, "Unbanned user"],
  ])("records exactly one trusted event for %j", async (body, action) => {
    const res = response();
    await updateBanStatus({ user: { id: "actor", name: "Admin", role: "admin" }, params: { userId: "user-1" }, body, headers: {} } as any, res as any);
    expect(seams.auditValues).toHaveLength(1);
    expect(seams.auditValues[0]).toMatchObject({ actorId: "actor", actorName: "Admin", actorRole: "admin", actionType: "update", action, target: "Target" });
  });

  it("records exactly one trusted event for deletion", async () => {
    const res = response();
    await removeUser({ user: { id: "actor", name: "Admin", role: "admin" }, params: { userId: "user-1" }, headers: {} } as any, res as any);
    expect(seams.auditValues).toHaveLength(1);
    expect(seams.auditValues[0]).toMatchObject({ actorId: "actor", actorName: "Admin", actorRole: "admin", actionType: "delete", action: "Removed user", target: "Target" });
  });

  it("does not audit a failed Better Auth mutation", async () => {
    seams.banUser.mockRejectedValue(new Error("business failure"));
    const res = response();
    await updateBanStatus({ user: { id: "actor", name: "Admin", role: "admin" }, params: { userId: "user-1" }, body: { banned: true, banReason: "spam" }, headers: {} } as any, res as any);
    expect(seams.auditValues).toHaveLength(0);
    expect(res.status).toHaveBeenCalledWith(500);
  });

  it("does not audit a failed unban", async () => {
    seams.unbanUser.mockRejectedValue(new Error("unban failure"));
    const res = response();
    await updateBanStatus({ user: { id: "actor", name: "Admin", role: "admin" }, params: { userId: "user-1" }, body: { banned: false }, headers: {} } as any, res as any);
    expect(seams.auditValues).toHaveLength(0);
  });

  it("does not audit a failed deletion", async () => {
    seams.removeUser.mockRejectedValue(new Error("delete failure"));
    const res = response();
    await removeUser({ user: { id: "actor", name: "Admin", role: "admin" }, params: { userId: "user-1" }, headers: {} } as any, res as any);
    expect(seams.auditValues).toHaveLength(0);
  });

  it("keeps a successful business response when audit persistence fails", async () => {
    seams.insert.mockImplementation(() => { throw new Error("database secret"); });
    const res = response();
    await updateBanStatus({ user: { id: "actor", name: "Admin", role: "admin" }, params: { userId: "user-1" }, body: { banned: true, banReason: "spam" }, headers: {} } as any, res as any);
    expect(res.json).toHaveBeenCalledWith(expect.objectContaining({ success: true, banned: true }));
    expect(JSON.stringify(res.json.mock.calls)).not.toContain("database secret");
  });
});

import express from "express";
import request from "supertest";
import { describe, expect, it, vi } from "vitest";

const state = vi.hoisted(() => ({ role: "moderator", read: vi.fn() }));
vi.mock("../../middleware/auth.middleware", () => ({
  requireAuth: (req: any, res: any, next: any) => { if (!req.headers.cookie && !req.headers.authorization) return res.status(401).json({ error: "Unauthorized" }); req.user = { id: "actor", name: "Actor", role: state.role }; next(); },
  requireWebGovernance: (req: any, res: any, next: any) => { if (req.headers.authorization) return res.status(403).json({ error: "Forbidden" }); if (!req.headers.cookie) return res.status(401).json({ error: "Unauthorized" }); next(); },
  requireModeratorOrAdmin: (req: any, res: any, next: any) => ["moderator", "admin"].includes(req.user?.role) ? next() : res.status(403).json({ error: "Forbidden" }),
}));
vi.mock("./audit.controller", () => ({ getAuditLog: state.read }));
import { auditLogRouter } from "./audit.routes";

const app = express();
app.use("/admin/audit-log", auditLogRouter);

describe("audit log route seam", () => {
  it.each(["moderator", "admin"])("allows cookie governance role %s", async (role) => {
    state.role = role;
    state.read.mockImplementation((_req: any, res: any) => res.json({ success: true, entries: [] }));
    const response = await request(app).get("/admin/audit-log").set("Cookie", "better-auth.session_token=opaque");
    expect(response.status).toBe(200);
  });

  it("routes reads without a persistence call", async () => {
    state.read.mockImplementation((_req: any, res: any) => res.json({ success: true, entries: [] }));
    await request(app).get("/admin/audit-log").set("Cookie", "better-auth.session_token=opaque");
    expect(state.read).toHaveBeenCalled();
  });

  it.each([
    ["unauthenticated", {}, 401],
    ["ordinary user", { cookie: "session=x" }, 403],
    ["Bearer-only", { authorization: "Bearer token" }, 403],
  ])("rejects %s", async (_label, headers, status) => {
    state.role = "user";
    expect((await request(app).get("/admin/audit-log").set(headers as any)).status).toBe(status);
  });
});

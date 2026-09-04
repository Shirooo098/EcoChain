import express from "express";
import request from "supertest";
import { describe, expect, it, vi } from "vitest";

const state = vi.hoisted(() => ({ role: "moderator" }));
vi.mock("../../middleware/auth.middleware", () => ({
  requireAuth: (req: any, _res: any, next: any) => { req.user = { role: state.role }; next(); },
  requireWebGovernance: (_req: any, _res: any, next: any) => next(),
  requireAdmin: (req: any, res: any, next: any) => state.role === "admin" ? next() : res.status(403).json({ error: "Forbidden" }),
  requireCompletedMobileUser: [(req: any, _res: any, next: any) => next()],
}));
vi.mock("../../middleware/kiosk-auth.middleware", () => ({ requireKiosk: (_req: any, _res: any, next: any) => next() }));
vi.mock("../../middleware/otp-throttling-gate.middleware", () => ({ otpThrottlingGate: (_req: any, _res: any, next: any) => next() }));
vi.mock("./kiosk-submission.controller", () => ({
  createUserDepositPass: vi.fn(),
  createQrReservation: vi.fn(),
  finalizeKioskSubmission: vi.fn(),
  sendKioskOtp: vi.fn(),
  verifyKioskOtp: vi.fn(),
  listQuarantinedReservations: vi.fn(),
  retryQuarantinedReservation: (_req: any, res: any) => res.json({ status: "open" }),
  rejectQuarantinedReservation: (_req: any, res: any) => res.json({ status: "rejected" }),
  quarantineReservation: vi.fn(),
}));
import { kioskRouter } from "./kiosk.routes";
const app = express(); app.use(express.json()); app.use(kioskRouter);

describe("quarantine route role policy", () => {
  it.each(["moderator", "admin"])("allows %s retry", async (role) => { state.role = role; expect((await request(app).post("/quarantine/id/retry")).status).toBe(200); });
  it("allows only admins to reject", async () => { state.role = "moderator"; expect((await request(app).post("/quarantine/id/reject").send({ reason: "unsafe" })).status).toBe(403); state.role = "admin"; expect((await request(app).post("/quarantine/id/reject").send({ reason: "unsafe" })).status).toBe(200); });
});

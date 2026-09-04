import { describe, expect, it, vi } from "vitest";

const seams = vi.hoisted(() => ({ transaction: vi.fn() }));
vi.mock("../../lib/db", () => ({ db: { transaction: seams.transaction } }));

import { rejectQuarantinedReservation, retryQuarantinedReservation } from "./kiosk-submission.controller";

describe("kiosk quarantine audit transaction", () => {
  it("does not return success when the coupled audit insert rejects", async () => {
    const reservation = { status: "quarantined" };
    const tx = {
      update: () => ({ set: (values: any) => ({ where: () => ({ returning: vi.fn().mockImplementation(async () => { reservation.status = values.status; return [{ id: "reservation-1" }]; }) }) }) }),
      insert: () => ({ values: vi.fn().mockRejectedValue(new Error("audit failure")) }),
    };
    seams.transaction.mockImplementation(async (callback) => { const before = reservation.status; try { return await callback(tx); } catch (error) { reservation.status = before; throw error; } });
    const res = { status: vi.fn().mockReturnThis(), json: vi.fn() };
    await expect(retryQuarantinedReservation({ params: { reservationId: "reservation-1" }, user: { id: "actor", name: "Admin", role: "admin" }, ip: "127.0.0.1" } as any, res as any)).rejects.toThrow("audit failure");
    expect(reservation.status).toBe("quarantined");
    expect(res.json).not.toHaveBeenCalled();
  });

  it("couples rejection state to its audit insert", async () => {
    const reservation = { status: "quarantined" };
    const tx = {
      update: () => ({ set: (values: any) => ({ where: () => ({ returning: vi.fn().mockImplementation(async () => { reservation.status = values.status; return [{ id: "reservation-1" }]; }) }) }) }),
      insert: () => ({ values: vi.fn().mockRejectedValue(new Error("audit failure")) }),
    };
    seams.transaction.mockImplementation(async (callback) => { const before = reservation.status; try { return await callback(tx); } catch (error) { reservation.status = before; throw error; } });
    const res = { status: vi.fn().mockReturnThis(), json: vi.fn() };
    await expect(rejectQuarantinedReservation({ params: { reservationId: "reservation-1" }, body: { reason: "unsafe" }, user: { id: "actor", name: "Admin", role: "admin" }, ip: "127.0.0.1" } as any, res as any)).rejects.toThrow("audit failure");
    expect(reservation.status).toBe("quarantined");
    expect(res.json).not.toHaveBeenCalled();
  });
});

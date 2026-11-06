import { Router } from "express";
import {
  requireAdmin,
  requireAuth,
  requireCompletedMobileUser,
  requireWebGovernance,
} from "../../middleware/auth.middleware";
import {
  createKiosk,
  listAdminKiosks,
  listKiosks,
  retireKiosk,
  updateKiosk,
} from "./kiosks.controller";

export const adminKiosksRouter = Router();

adminKiosksRouter.use(requireAuth, requireWebGovernance);

adminKiosksRouter.get("/", listAdminKiosks);

adminKiosksRouter.post("/", requireAdmin, createKiosk);

adminKiosksRouter.patch("/:id", requireAdmin, updateKiosk);

adminKiosksRouter.delete("/:id", requireAdmin, retireKiosk);

export const kiosksRouter = Router();

kiosksRouter.get("/", requireCompletedMobileUser, listKiosks);

// Deposit passes are intentionally not accepted by a kiosk until they are
// persisted server-side and bound to a single submission.
kiosksRouter.post("/:kioskId/deposit-pass", (_req, res) => {
  res
    .status(410)
    .json({ error: "Deposit passes are temporarily unavailable." });
});

import { Router } from "express";
import { requireCompletedMobileUser } from "../../middleware/auth.middleware";
import { listKiosks } from "./kiosks.controller";

export const kiosksRouter = Router();

kiosksRouter.get("/", requireCompletedMobileUser, listKiosks);

// Deposit passes are intentionally not accepted by a kiosk until they are
// persisted server-side and bound to a single submission.
kiosksRouter.post("/:kioskId/deposit-pass", (_req, res) => {
  res
    .status(410)
    .json({ error: "Deposit passes are temporarily unavailable." });
});

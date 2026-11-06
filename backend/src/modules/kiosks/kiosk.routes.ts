import { Router } from "express";
import {
  requireAuth,
  requireCompletedMobileUser,
  requireAdmin,
  requireWebGovernance,
} from "../../middleware/auth.middleware";
import {
  requireActiveKiosk,
  requireKiosk,
} from "../../middleware/kiosk-auth.middleware";
import { otpThrottlingGate } from "../../middleware/otp-throttling-gate.middleware";
import {
  createUserDepositPass,
  createQrReservation,
  finalizeKioskSubmission,
  sendKioskOtp,
  verifyKioskOtp,
  listQuarantinedReservations,
  retryQuarantinedReservation,
  rejectQuarantinedReservation,
  quarantineReservation,
} from "./kiosk-submission.controller";
import {
  getOrCreateUserReusableDepositPass,
  resetUserReusableDepositPass,
} from "./reusable-deposit-pass.controller";

export const kioskRouter = Router();

kioskRouter.post(
  "/reservations/qr",
  requireKiosk,
  requireActiveKiosk,
  createQrReservation,
);

kioskRouter.post(
  "/auth/send-otp",
  requireKiosk,
  requireActiveKiosk,
  otpThrottlingGate,
  sendKioskOtp,
);

kioskRouter.post(
  "/auth/verify",
  requireKiosk,
  requireActiveKiosk,
  verifyKioskOtp,
);

kioskRouter.post("/submissions", requireKiosk, finalizeKioskSubmission);

kioskRouter.post(
  "/reservations/:reservationId/quarantine",
  requireKiosk,
  quarantineReservation,
);

kioskRouter.get(
  "/quarantine",
  requireAuth,
  requireWebGovernance,
  listQuarantinedReservations,
);

kioskRouter.post(
  "/quarantine/:reservationId/retry",
  requireAuth,
  requireWebGovernance,
  retryQuarantinedReservation,
);

kioskRouter.post(
  "/quarantine/:reservationId/reject",
  requireAuth,
  requireWebGovernance,
  requireAdmin,
  rejectQuarantinedReservation,
);

export const userDepositPassRouter = Router();

userDepositPassRouter.post(
  "/deposit-pass",
  ...requireCompletedMobileUser,
  createUserDepositPass,
);

userDepositPassRouter.post(
  "/deposit-pass/reusable",
  ...requireCompletedMobileUser,
  getOrCreateUserReusableDepositPass,
);

userDepositPassRouter.post(
  "/deposit-pass/reusable/reset",
  ...requireCompletedMobileUser,
  resetUserReusableDepositPass,
);

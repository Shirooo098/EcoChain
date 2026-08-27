import { Router } from "express";

export const submissionsRouter = Router();

// Retired: client-supplied material weights cannot be a points authority.
submissionsRouter.post("/user/submission", (_req, res) =>
  res.status(410).json({ error: "Client submissions are no longer accepted." }),
);

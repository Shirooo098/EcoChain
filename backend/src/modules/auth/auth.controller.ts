import { Request, Response } from "express";
import { isUserSMSVerified } from "../../lib/phone";

export const getStatus = (req: Request, res: Response) => {
  res.json({
    authenticated: true,
    user: req.user,
    smsVerified: isUserSMSVerified(req.user),
    role: req.user?.role || "user",
  });
};

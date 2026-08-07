import { Router } from "express";
import multer from "multer";
import { requireAuth, requireVerifiedSMS, requireMobileUser } from "../../middleware/auth.middleware";
import { getProfile, getDashboard, scanImage } from "./user.controller";

export const userRouter = Router();
const upload = multer({ storage: multer.memoryStorage() });

userRouter.use(requireAuth);

userRouter.get("/user/profile", getProfile);

userRouter.use(requireVerifiedSMS);

userRouter.post("/user/scan", requireMobileUser, upload.single("file"), scanImage);
userRouter.get("/dashboard", getDashboard);

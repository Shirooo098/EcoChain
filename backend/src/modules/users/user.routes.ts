import { Router } from "express";
import multer from "multer";
import { requireCompletedMobileUser } from "../../middleware/auth.middleware";
import { getProfile, getDashboard, scanImage } from "./user.controller";

export const userRouter = Router();
const upload = multer({ storage: multer.memoryStorage() });

userRouter.use(requireCompletedMobileUser);

userRouter.get("/user/profile", getProfile);

userRouter.post("/user/scan", upload.single("file"), scanImage);

userRouter.get("/dashboard", getDashboard);

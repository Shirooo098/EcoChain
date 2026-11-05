import { Router, Request, Response, NextFunction } from "express";
import multer from "multer";
import { requireCompletedMobileUser } from "../../middleware/auth.middleware";
import { uploadAvatar } from "./avatar.controller";

export const avatarRouter = Router();

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (!file.mimetype.startsWith("image/")) {
      return cb(new Error("Only image files are allowed"));
    }

    cb(null, true);
  },
});

avatarRouter.post(
  "/upload-avatar",
  ...requireCompletedMobileUser,
  upload.single("file"),
  uploadAvatar,
);

avatarRouter.use(
  (err: any, _req: Request, res: Response, _next: NextFunction) => {
    if (err instanceof multer.MulterError) {
      return res.status(400).json({ error: err.message });
    }

    if (err) {
      console.error("Avatar route error:", err);

      return res.status(500).json({ error: err.message || "Upload failed" });
    }

    _next();
  },
);
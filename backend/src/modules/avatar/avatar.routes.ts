import { Router, Request, Response, NextFunction } from "express";
import multer from "multer";
import { auth } from "../../lib/auth";
import { fromNodeHeaders } from "better-auth/node";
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

async function requireSession(req: Request, res: Response, next: NextFunction) {
  try {
    const session = await auth.api.getSession({
      headers: fromNodeHeaders(req.headers),
    });

    if (!session) {
      return res.status(401).json({ error: "Unauthorized" });
    }

    (req as any).session = session;
    next();
  } catch (err) {
    console.error("Session check failed:", err);
    return res.status(500).json({ error: "Session check failed" });
  }
}

avatarRouter.post("/upload-avatar", requireSession, upload.single("file"), uploadAvatar);

avatarRouter.use((err: any, _req: Request, res: Response, _next: NextFunction) => {
  if (err instanceof multer.MulterError) {
    return res.status(400).json({ error: err.message });
  }
  if (err) {
    console.error("Avatar route error:", err);
    return res.status(500).json({ error: err.message || "Upload failed" });
  }
  _next();
});

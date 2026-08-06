import express, { Router, NextFunction, Request, Response } from "express";
import multer from "multer";
import cloudinary from "../lib/cloudinary";
import { auth } from "../lib/auth";
import { fromNodeHeaders } from "better-auth/node";

const router = Router();

// Files never touch local disk — kept in memory just long enough to stream
// straight to Cloudinary.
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

// Auth check runs BEFORE multer processes the upload, so unauthenticated
// requests never get this far.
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

function uploadToCloudinary(buffer: Buffer, userId: string): Promise<string> {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder: "ecochain/avatars",
        public_id: `user_${userId}`,
        overwrite: true,
        resource_type: "image",
      },
      (err, result) => {
        if (err || !result) {
          return reject(err || new Error("Cloudinary upload returned no result"));
        }
        resolve(result.secure_url);
      }
    );
    stream.end(buffer);
  });
}

router.post(
  "/upload-avatar",
  requireSession,
  upload.single("file"),
  async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ error: "No file uploaded" });
      }

      const userId = (req as any).session.user.id;
      const url = await uploadToCloudinary(req.file.buffer, userId);

      return res.json({ url });
    } catch (err) {
      console.error("Avatar upload failed:", err);
      return res.status(500).json({ error: "Upload failed" });
    }
  }
);

// Catches errors thrown by the multer middleware itself (file too large,
// wrong mimetype, etc.) before the route handler ever runs.
router.use((err: any, _req: Request, res: Response, _next: NextFunction) => {
  if (err instanceof multer.MulterError) {
    return res.status(400).json({ error: err.message });
  }
  if (err) {
    console.error("Avatar route error:", err);
    return res.status(500).json({ error: err.message || "Upload failed" });
  }
  _next();
});



export default router;
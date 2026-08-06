import express, { Router } from "express";
import multer from "multer";
import { auth } from "../lib/auth";
import { fromNodeHeaders } from "better-auth/node";
import cloudinary from "../lib/cloudinary";
import { db } from "../lib/db";
import { user as userTable } from "../lib/schema";
import { eq } from "drizzle-orm";

const router = Router();

// Memory storage — we never touch the local disk, just pass the buffer to Cloudinary
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
  fileFilter: (_req, file, cb) => {
    if (!file.mimetype.startsWith("image/")) {
      return cb(new Error("Only image files are allowed"));
    }
    cb(null, true);
  },
});

function uploadBufferToCloudinary(
  buffer: Buffer,
  publicId: string
): Promise<{ secure_url: string; public_id: string }> {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder: "ecochain/avatars",
        public_id: publicId,
        overwrite: true,
        resource_type: "image",
        // Auto-crop to a square-ish face-centered thumbnail; tweak as you like
        transformation: [
          { width: 512, height: 512, crop: "fill", gravity: "face" },
          { quality: "auto", fetch_format: "auto" },
        ],
      },
      (error, result) => {
        if (error || !result) return reject(error);
        resolve({ secure_url: result.secure_url, public_id: result.public_id });
      }
    );
    stream.end(buffer);
  });
}

router.post("/upload-avatar", upload.single("file"), async (req, res) => {
  try {
    const session = await auth.api.getSession({
      headers: fromNodeHeaders(req.headers),
    });

    if (!session) {
      return res.status(401).json({ error: "Unauthorized" });
    }

    if (!req.file) {
      return res.status(400).json({ error: "No file uploaded" });
    }

    // One stable public_id per user means re-uploading always overwrites
    // the same Cloudinary asset instead of piling up orphaned images.
    const publicId = `user_${session.user.id}`;

    const { secure_url } = await uploadBufferToCloudinary(
      req.file.buffer,
      publicId
    );

    // Persist the new avatar URL on the user record right away, so it's
    // consistent even if the client's later authClient.updateUser call fails.
    await db
      .update(userTable)
      .set({ image: secure_url })
      .where(eq(userTable.id, session.user.id));

    return res.json({ url: secure_url });
  } catch (err) {
    console.error("Avatar upload failed:", err);
    return res.status(500).json({ error: "Upload failed" });
  }
});

export default router;
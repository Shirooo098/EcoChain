import express, { Router } from "express";
import multer from "multer";
import path from "path";
import fs from "fs";
import { auth } from "../lib/auth";
import { fromNodeHeaders } from "better-auth/node";

const router = Router();

const UPLOAD_DIR = path.join(process.cwd(), "uploads", "avatars");
fs.mkdirSync(UPLOAD_DIR, { recursive: true });

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, UPLOAD_DIR),
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname) || ".jpg";
    cb(null, `${Date.now()}-${Math.round(Math.random() * 1e9)}${ext}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
  fileFilter: (_req, file, cb) => {
    if (!file.mimetype.startsWith("image/")) {
      return cb(new Error("Only image files are allowed"));
    }
    cb(null, true);
  },
});

// Serve uploaded avatars as static files
router.use("/avatars", express.static(UPLOAD_DIR));

router.post("/upload-avatar", upload.single("file"), async (req, res) => {
  try {
    // Verify the request is authenticated via Better Auth session/bearer token
    const session = await auth.api.getSession({
      headers: fromNodeHeaders(req.headers),
    });

    if (!session) {
      return res.status(401).json({ error: "Unauthorized" });
    }

    if (!req.file) {
      return res.status(400).json({ error: "No file uploaded" });
    }

    const baseURL = process.env.BETTER_AUTH_URL || "http://localhost:5000";
    const url = `${baseURL}/avatars/${req.file.filename}`;

    return res.json({ url });
  } catch (err) {
    console.error("Avatar upload failed:", err);
    return res.status(500).json({ error: "Upload failed" });
  }
});

export default router;
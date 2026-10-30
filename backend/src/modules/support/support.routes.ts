import { Router, Request, Response, NextFunction } from "express";
import multer from "multer";
import {
  requireAuth,
  requireCompletedMobileUser,
  requireModeratorOrAdmin,
  requireWebGovernance,
} from "../../middleware/auth.middleware";
import { getMyTicket, listMyTickets, listTickets, submitTicket, updateTicketStatus } from "./support.controller";

export const userSupportRouter = Router();

// Optional single screenshot. No SVG: it can carry script.
const ALLOWED_IMAGE_TYPES = new Set(["image/jpeg", "image/jpg", "image/png", "image/webp", "image/heic", "image/heif"]);

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024, files: 1 },
  fileFilter: (_req, file, cb) => {
    if (!ALLOWED_IMAGE_TYPES.has(file.mimetype)) {
      return cb(new Error("Only JPEG, PNG, WebP or HEIC images are allowed."));
    }

    cb(null, true);
  },
});

userSupportRouter.post("/", ...requireCompletedMobileUser, upload.single("file"), submitTicket);

userSupportRouter.get("/mine", ...requireCompletedMobileUser, listMyTickets);

userSupportRouter.get("/mine/:id", ...requireCompletedMobileUser, getMyTicket);

export const adminSupportRouter = Router();

adminSupportRouter.get("/tickets", requireAuth, requireWebGovernance, requireModeratorOrAdmin, listTickets);

adminSupportRouter.patch("/tickets/:id", requireAuth, requireWebGovernance, requireModeratorOrAdmin, updateTicketStatus);

userSupportRouter.use((err: unknown, _req: Request, res: Response, next: NextFunction) => {
  if (err instanceof multer.MulterError) {
    return res.status(400).json({ error: err.code === "LIMIT_FILE_SIZE" ? "Attachment must be under 5 MB." : "Invalid attachment." });
  }

  if (err instanceof Error && err.message === "Only JPEG, PNG, WebP or HEIC images are allowed.") {
    return res.status(400).json({ error: err.message });
  }

  next(err);
});

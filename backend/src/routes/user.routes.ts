import { Router, Request, Response } from "express";
import multer from "multer";
import { requireAuth, requireVerifiedSMS, requireMobileUser } from "../middleware/auth.middleware";

export const userRouter = Router();
const upload = multer({ storage: multer.memoryStorage() });

// Apply requireAuth requirement to all routes in this router
userRouter.use(requireAuth);

/**
 * Reusable User Metadata Projection Helper.
 * Ensures consistent serialization of user profile fields and verification status across endpoints.
 */
function projectUserMetadata(user: any) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    phone: user.phoneNumber,
    phoneNumberVerified: user.phoneNumberVerified,
    role: user.role || "user",
  };
}

/**
 * Basic Authenticated Profile Endpoint
 * Accessible by any authenticated User (via Web Cookies or Mobile Bearer Token),
 * returning User metadata and SMS verification gate status prior to operational domain gating.
 */
userRouter.get("/user/profile", (req: Request, res: Response) => {
  res.json({
    success: true,
    user: projectUserMetadata(req.user),
  });
});

// Apply SMS Verification requirement to all operational domain routes below
userRouter.use(requireVerifiedSMS);

/**
 * User Scanning Gateway Endpoint under Namespaced Domain Routing (/user/scan)
 * Authenticates via stateless Bearer token (Strict Platform-Role Gating), receives multipart image in RAM,
 * attaches ML_SERVICE_API_KEY to X-API-Key, and proxies directly to the inference microservice.
 */
userRouter.post(
  "/user/scan",
  requireMobileUser,
  upload.single("file"),
  async (req: Request, res: Response): Promise<void> => {
    try {
      const file = req.file;
      if (!file || !file.buffer) {
        res.status(400).json({ error: "Bad Request", message: "An image file payload is required for detection." });
        return;
      }

      const mlServiceUrl = process.env.ML_SERVICE_URL || "http://localhost:8000";
      const mlApiKey = process.env.ML_SERVICE_API_KEY || "test_ml_service_secret";

      const blob = new Blob([file.buffer], { type: file.mimetype || "application/octet-stream" });
      const formData = new FormData();
      formData.append("file", blob, file.originalname || "scan.jpg");

      const mlRes = await fetch(`${mlServiceUrl}/predict`, {
        method: "POST",
        headers: {
          "X-API-Key": mlApiKey,
        },
        body: formData,
      });

      if (!mlRes.ok) {
        const errText = await mlRes.text();
        res.status(mlRes.status || 502).json({
          error: "Inference Proxy Error",
          details: errText || mlRes.statusText,
        });
        return;
      }

      const data = await mlRes.json();
      res.status(200).json(data);
    } catch (err: any) {
      console.error("Error proxying scanning request to ML microservice:", err);
      res.status(502).json({ error: "Gateway Timeout or Unreachable ML Service", details: err.message });
    }
  }
);

/**
 * General Verified User Endpoint
 * Accessible by any User, Moderator, or Admin whose phone number is unique and verified via SMS.
 */
userRouter.get("/dashboard", (req: Request, res: Response) => {
  res.json({
    success: true,
    message: "Welcome to the EcoChain dashboard! Your session is authenticated and SMS verified.",
    user: projectUserMetadata(req.user),
  });
});

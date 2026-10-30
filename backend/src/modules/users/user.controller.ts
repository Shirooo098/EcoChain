import { Request, Response } from "express";
import { isProfileComplete } from "../../lib/profile-completion";
import { requireEnv } from "../../lib/required-env";

export function projectUserMetadata(user: any) {
  const isOwner = user && user.__isOwner !== false;

  const publicEmail =
    typeof user?.email === "string" &&
    !user.email.endsWith("@phone.ecochain.internal")
      ? user.email
      : undefined;

  return {
    id: user.id,
    name: user.name,
    ...(isOwner && publicEmail ? { email: publicEmail } : {}),
    phone: user.phoneNumber,
    phoneNumberVerified: user.phoneNumberVerified,
    role: user.role || "user",
    profileCompleted: isProfileComplete(user),
  };
}

export const getProfile = (req: Request, res: Response) => {
  res.json({
    success: true,
    user: projectUserMetadata(req.user),
  });
};

export const getDashboard = (req: Request, res: Response) => {
  res.json({
    success: true,
    message:
      "Welcome to the EcoLekta dashboard! Your session is authenticated and SMS verified.",
    user: projectUserMetadata(req.user),
  });
};

export const scanImage = async (req: Request, res: Response): Promise<void> => {
  try {
    const file = req.file;

    if (!file || !file.buffer) {
      res.status(400).json({
        error: "Bad Request",
        message: "An image file payload is required for detection.",
      });

      return;
    }

    const mlServiceUrl = process.env.ML_SERVICE_URL || "http://localhost:8000";
    const mlApiKey = requireEnv("ML_SERVICE_API_KEY");

    const blob = new Blob([file.buffer], {
      type: file.mimetype || "application/octet-stream",
    });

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
    res.status(502).json({
      error: "Gateway Timeout or Unreachable ML Service",
      details: err.message,
    });
  }
};

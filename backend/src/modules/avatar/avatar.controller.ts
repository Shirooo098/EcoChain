import { Request, Response } from "express";
import cloudinary from "../../lib/cloudinary";
import { auth } from "../../lib/auth"; // adjust if your betterAuth instance lives elsewhere

export function uploadToCloudinary(
  buffer: Buffer,
  userId: string,
): Promise<string> {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder: "ecochain/avatars",
        public_id: `user_${userId}`,
        overwrite: true,
        invalidate: true,
        resource_type: "image",
      },
      (err, result) => {
        if (err || !result) {
          return reject(
            err || new Error("Cloudinary upload returned no result"),
          );
        }
        resolve(result.secure_url);
      },
    );
    stream.end(buffer);
  });
}

export const uploadAvatar = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    if (!req.file) {
      res.status(400).json({ error: "No file uploaded" });
      return;
    }

    const userId = (req as any).user?.id;
    if (!userId) {
      res.status(401).json({ error: "Unauthorized" });
      return;
    }

    const url = await uploadToCloudinary(req.file.buffer, userId);

    // Save the image on the user row directly
    const ctx = await auth.$context;
    await ctx.internalAdapter.updateUser(userId, { image: url });

    res.json({ url });
  } catch (err) {
    console.error("Avatar upload failed:", err);
    res.status(500).json({ error: "Upload failed" });
  }
};
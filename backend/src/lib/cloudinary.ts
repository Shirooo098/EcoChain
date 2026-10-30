import { v2 as cloudinary } from "cloudinary";
import dotenv from "dotenv";

dotenv.config();

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
  secure: true,
});

export default cloudinary;

export function uploadImage(
  buffer: Buffer,
  options: { folder: string; public_id?: string; overwrite?: boolean; invalidate?: boolean },
): Promise<string> {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      { ...options, resource_type: "image" },
      (err, result) => {
        if (err || !result) {
          return reject(err || new Error("Cloudinary upload returned no result"));
        }

        resolve(result.secure_url);
      },
    );

    stream.end(buffer);
  });
}

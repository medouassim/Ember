import { v2 as cloudinary, type UploadApiResponse } from "cloudinary";

if (!process.env.CLOUDINARY_CLOUD_NAME) {
  throw new Error("CLOUDINARY_CLOUD_NAME is not set in environment variables");
}
if (!process.env.CLOUDINARY_API_KEY) {
  throw new Error("CLOUDINARY_API_KEY is not set in environment variables");
}
if (!process.env.CLOUDINARY_API_SECRET) {
  throw new Error("CLOUDINARY_API_SECRET is not set in environment variables");
}

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
  secure: true,
});

/**
 * Streams an in-memory image buffer to Cloudinary and resolves with the result.
 *
 * The asset is keyed by userId, so re-uploading replaces a user's existing
 * avatar instead of leaving orphaned files behind. `secure_url` still carries a
 * fresh `/v<version>/` segment each time, so the new image isn't served from
 * a stale browser cache.
 */
export function uploadAvatar(
  buffer: Buffer,
  userId: string
): Promise<UploadApiResponse> {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder: "ember/avatars",
        public_id: userId,
        overwrite: true,
        invalidate: true,
        resource_type: "image",
        format: "webp",
        transformation: [
          { width: 512, height: 512, crop: "fill", gravity: "face" },
        ],
      },
      (error, result) => {
        if (error) return reject(error);
        if (!result) return reject(new Error("Cloudinary returned no result"));
        resolve(result);
      }
    );

    stream.end(buffer);
  });
}

export default cloudinary;

import cloudinary from "cloudinary";
import fs from "fs";
import path from "path";
import { randomUUID } from "crypto";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const { v2: cloudinaryV2 } = cloudinary;

const STORAGE_PROVIDER = process.env.STORAGE_PROVIDER || "local";

// Cloudinary configuration
cloudinaryV2.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

// Cloudinary Upload
const uploadToCloudinary = (file) => {
  return new Promise((resolve, reject) => {
    const resourceType = file.mimetype.startsWith("video/")
      ? "video"
      : file.mimetype === "application/pdf"
        ? "raw"
        : "image";

    const uploadStream = cloudinaryV2.uploader.upload_stream(
      {
        folder: "ecommerce",
        resource_type: resourceType,
      },
      (error, result) => {
        if (error) return reject(error);

        resolve({
          url: result.secure_url,
          publicId: result.public_id,
          storage: "cloudinary",
          resourceType,
        });
      }
    );

    uploadStream.end(file.buffer);
  });
};

// Local VPS Upload
const uploadToLocal = async (file) => {
  const uploadDir = path.join(__dirname, "../uploads");

  await fs.promises.mkdir(uploadDir, { recursive: true });

  const extension = path.extname(file.originalname).toLowerCase();
  const filename = `${randomUUID()}${extension}`;

  const filePath = path.join(uploadDir, filename);

  await fs.promises.writeFile(filePath, file.buffer);

  return {
    url: `${process.env.API_BASE_URL}/uploads/${filename}`,
    publicId: filename,
    storage: "local",
    resourceType: file.mimetype.startsWith("video/")
      ? "video"
      : file.mimetype === "application/pdf"
        ? "raw"
        : "image",
  };
};

// Common Upload Function
const uploadFile = async (file) => {
  if (!file) {
    throw new Error("File is required");
  }

  if (STORAGE_PROVIDER === "cloudinary") {
    return uploadToCloudinary(file);
  }

  if (STORAGE_PROVIDER === "local") {
    return uploadToLocal(file);
  }

  throw new Error("Invalid storage provider");
};

export { uploadFile };
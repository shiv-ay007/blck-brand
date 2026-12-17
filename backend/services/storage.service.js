import fs from "fs";
import path from "path";
import { randomUUID } from "crypto";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const uploadToLocal = async (file) => {
  const uploadDir = path.join(__dirname, "../uploads");

  await fs.promises.mkdir(uploadDir, { recursive: true });

  const extension = path.extname(file.originalname).toLowerCase();
  const filename = `${randomUUID()}${extension}`;

  const filePath = path.join(uploadDir, filename);

  await fs.promises.writeFile(filePath, file.buffer);
  const apiBaseUrl = (process.env.API_BASE_URL || "").trim().replace(/\/$/, "");

  return {
    url: apiBaseUrl ? `${apiBaseUrl}/uploads/${filename}` : `/uploads/${filename}`,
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
  return uploadToLocal(file);
};

export { uploadFile };
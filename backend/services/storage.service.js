import fs from "fs";
import path from "path";
import crypto from "crypto";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const getCloudinaryConfig = () => {
  const cloudName = (process.env.CLOUDINARY_CLOUD_NAME || "").trim();
  const apiKey = (process.env.CLOUDINARY_API_KEY || "").trim();
  const apiSecret = (process.env.CLOUDINARY_API_SECRET || "").trim();
  return {
    cloudName,
    apiKey,
    apiSecret,
    isReady: Boolean(cloudName && apiKey && apiSecret),
  };
};

const uploadToCloudinary = async (file) => {
  const { cloudName, apiKey, apiSecret } = getCloudinaryConfig();
  const timestamp = Math.floor(Date.now() / 1000);
  const folder = "ecommerce";
  const signString = `folder=${folder}&timestamp=${timestamp}${apiSecret}`;
  const signature = crypto.createHash("sha1").update(signString).digest("hex");

  const form = new FormData();
  const blob = new Blob([file.buffer], {
    type: file.mimetype || "application/octet-stream",
  });
  form.append("file", blob, file.originalname || "upload");
  form.append("api_key", apiKey);
  form.append("timestamp", String(timestamp));
  form.append("folder", folder);
  form.append("signature", signature);

  const response = await fetch(
    `https://api.cloudinary.com/v1_1/${encodeURIComponent(cloudName)}/auto/upload`,
    {
      method: "POST",
      body: form,
      signal: AbortSignal.timeout(30000),
    }
  );

  const payload = await response.json();
  if (!response.ok || !payload?.secure_url) {
    throw new Error(payload?.error?.message || "Cloudinary upload failed");
  }

  return {
    url: payload.secure_url,
    publicId: payload.public_id || "",
    storage: "cloudinary",
    resourceType:
      payload.resource_type ||
      (file.mimetype?.startsWith("video/")
        ? "video"
        : file.mimetype === "application/pdf"
          ? "raw"
          : "image"),
  };
};

const uploadToLocal = async (file) => {
  const uploadDir = path.join(__dirname, "../uploads");

  await fs.promises.mkdir(uploadDir, { recursive: true });

  const extension = path.extname(file.originalname || "").toLowerCase();
  const filename = `${crypto.randomUUID()}${extension}`;

  const filePath = path.join(uploadDir, filename);

  await fs.promises.writeFile(filePath, file.buffer);
  const apiBaseUrl = (process.env.API_BASE_URL || "").trim().replace(/\/$/, "");

  return {
    url: apiBaseUrl ? `${apiBaseUrl}/uploads/${filename}` : `/uploads/${filename}`,
    publicId: filename,
    storage: "local",
    resourceType: file.mimetype?.startsWith("video/")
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

  const provider = (process.env.STORAGE_PROVIDER || "local").trim().toLowerCase();
  if (provider === "cloudinary" && getCloudinaryConfig().isReady) {
    return uploadToCloudinary(file);
  }

  return uploadToLocal(file);
};

export { uploadFile };
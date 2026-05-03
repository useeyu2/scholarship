import { Response } from "express";
import { v2 as cloudinary } from "cloudinary";
import config from "../config";
import { AuthRequest } from "../middleware/auth";

const allowedMimeTypes = new Set([
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "image/jpeg",
  "image/png",
]);

const hasCloudinaryConfig = () =>
  Boolean(config.cloudinary.cloudName && config.cloudinary.apiKey && config.cloudinary.apiSecret);

const getUploadFailureMessage = (err: unknown) => {
  const error = err as { http_code?: number; message?: string };
  const message = error.message || "";
  if (error.http_code === 403 || message.includes("403")) {
    return "Cloudinary rejected the upload. Check that the API key has upload/create permission.";
  }
  return "File upload failed. Check the Cloudinary configuration and try again.";
};

const uploadBuffer = (file: Express.Multer.File) =>
  new Promise<{ secure_url: string; public_id: string; resource_type: string; bytes: number; format?: string }>((resolve, reject) => {
    cloudinary.uploader.upload_stream(
      {
        folder: "scholarlink/documents",
        resource_type: "auto",
        use_filename: true,
        unique_filename: true,
      },
      (error, result) => {
        if (error || !result) {
          reject(error || new Error("Cloudinary upload failed."));
          return;
        }
        resolve({
          secure_url: result.secure_url,
          public_id: result.public_id,
          resource_type: result.resource_type,
          bytes: result.bytes,
          format: result.format,
        });
      }
    ).end(file.buffer);
  });

export const uploadDocument = async (req: AuthRequest, res: Response) => {
  try {
    if (!hasCloudinaryConfig()) {
      return res.status(503).json({
        message: "File uploads are not configured. Add Cloudinary environment variables to enable uploads.",
      });
    }

    const file = req.file;
    if (!file) {
      return res.status(400).json({ message: "No file uploaded." });
    }
    if (!allowedMimeTypes.has(file.mimetype)) {
      return res.status(400).json({ message: "Unsupported file type. Upload PDF, DOC, DOCX, JPG, or PNG." });
    }

    cloudinary.config({
      cloud_name: config.cloudinary.cloudName,
      api_key: config.cloudinary.apiKey,
      api_secret: config.cloudinary.apiSecret,
    });

    const result = await uploadBuffer(file);
    res.status(201).json({
      url: result.secure_url,
      publicId: result.public_id,
      resourceType: result.resource_type,
      bytes: result.bytes,
      format: result.format,
      originalName: file.originalname,
    });
  } catch (err) {
    console.error("Cloudinary upload failed:", err);
    res.status(502).json({ message: getUploadFailureMessage(err) });
  }
};

import { Readable } from "node:stream";
import { fileTypeFromBuffer } from "file-type";
import cloudinary from "../../config/cloudinary.js";
import AppError from "../../utils/AppError.js";
import {
  ALLOWED_IMAGE_TYPES,
  MAX_IMAGE_SIZE,
  uploadFolders,
  type UploadType,
} from "./upload.validation.js";

interface UploadFile {
  buffer: Buffer;
  size: number;
  mimetype: string;
}

const uploadImage = async (file: UploadFile, uploadType: UploadType) => {
  if (!file) {
    throw new AppError("Please select an image", 400);
  }

  if (file.size > MAX_IMAGE_SIZE) {
    throw new AppError("Image size cannot exceed 5 MB", 400);
  }

  const detectedType = await fileTypeFromBuffer(file.buffer);

  if (
    !detectedType ||
    !ALLOWED_IMAGE_TYPES.includes(
      detectedType.mime as (typeof ALLOWED_IMAGE_TYPES)[number],
    ) ||
    detectedType.mime !== file.mimetype
  ) {
    throw new AppError("Only valid JPEG, PNG and WebP images are allowed", 400);
  }

  return new Promise((resolve, reject) => {
    const uploadStream = cloudinary.uploader.upload_stream(
      {
        folder: uploadFolders[uploadType],
        resource_type: "image",
        allowed_formats: ["jpg", "jpeg", "png", "webp"],
      },
      (error, result) => {
        if (error || !result) {
          reject(new AppError("Image upload failed", 500));
          return;
        }

        resolve({
          url: result.secure_url,
          publicId: result.public_id,
          format: result.format,
          size: result.bytes,
        });
      },
    );

    Readable.from(file.buffer).pipe(uploadStream);
  });
};

export default uploadImage;

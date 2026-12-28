import { Router } from "express";
import multer from "multer";
import AppError from "../../utils/AppError.js";
import authMiddleware from "../../middlewares/auth.middleware.js";
import uploadImageController from "./upload.controller.js";
import { MAX_IMAGE_SIZE, ALLOWED_IMAGE_TYPES } from "./upload.validation.js";

const router = Router();

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: MAX_IMAGE_SIZE,
    files: 1,
  },
  fileFilter: (_req, file, callback) => {
    if (
      !ALLOWED_IMAGE_TYPES.includes(
        file.mimetype as (typeof ALLOWED_IMAGE_TYPES)[number],
      )
    ) {
      callback(new AppError("Only JPEG, PNG and WebP images are allowed", 400));
      return;
    }

    callback(null, true);
  },
});

router.post("/", authMiddleware, upload.single("image"), uploadImageController);

export default router;

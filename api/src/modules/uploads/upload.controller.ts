import type { RequestHandler } from "express";
import AppError from "../../utils/AppError.js";
import uploadImage from "./upload.service.js";
import { uploadTypeSchema } from "./upload.validation.js";
import type { Request } from "express";

const uploadImageController: RequestHandler = async (
  req: Request,
  res,
  next,
) => {
  try {
    if (!req.file) {
      throw new AppError("Please select an image", 400);
    }

    const parsedType = uploadTypeSchema.safeParse(req.body.uploadType);

    if (!parsedType.success) {
      throw new AppError("Invalid image upload type", 400);
    }

    const uploadType = parsedType.data;
    const role = req.authUser?.role;

    const permissions = {
      category: ["ADMIN"],
      profile: ["CUSTOMER", "OPERATOR"],
      waste: ["CUSTOMER"],
      "collection-proof": ["OPERATOR"],
    };

    if (!role || !permissions[uploadType].includes(role)) {
      throw new AppError("You are not authorized to upload this image", 403);
    }

    const result = await uploadImage(req.file, uploadType);

    res.status(201).json({
      success: true,
      message: "Image uploaded successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

export default uploadImageController;

import mongoose from "mongoose";
import ServiceArea from "./service-area.model.js";
import type {
  CreateServiceAreaInput,
  UpdateServiceAreaInput,
} from "./service-area.validation.js";
import AppError from "../../utils/AppError.js";
import CollectionRequest from "../collection-requests/collection-request.model.js";

const createServiceArea = async (input: CreateServiceAreaInput) => {
  try {
    return await ServiceArea.create(input);
  } catch (error) {
    if (error instanceof Error && "code" in error && error.code === 11000) {
      throw new AppError("This service area already exists", 409);
    }

    throw error;
  }
};

const getActiveServiceAreas = async () => {
  return ServiceArea.find({ isActive: true }).sort({ name: 1 });
};

const getAllServiceAreas = async () => {
  return ServiceArea.find().sort({ createdAt: -1 });
};

const getServiceAreaById = async (id: string) => {
  if (!mongoose.isValidObjectId(id)) {
    throw new AppError("Invalid service area ID", 400);
  }

  const serviceArea = await ServiceArea.findById(id);

  if (!serviceArea) {
    throw new AppError("Service area not found", 404);
  }

  return serviceArea;
};

const updateServiceArea = async (id: string, input: UpdateServiceAreaInput) => {
  if (!mongoose.isValidObjectId(id)) {
    throw new AppError("Invalid service area ID", 400);
  }

  try {
    const serviceArea = await ServiceArea.findByIdAndUpdate(id, input, {
      new: true,
      runValidators: true,
    });

    if (!serviceArea) {
      throw new AppError("Service area not found", 404);
    }

    return serviceArea;
  } catch (error) {
    if (error instanceof Error && "code" in error && error.code === 11000) {
      throw new AppError("This service area already exists", 409);
    }

    throw error;
  }
};

const deactivateServiceArea = async (id: string) => {
  if (!mongoose.isValidObjectId(id)) {
    throw new AppError("Invalid service area ID", 400);
  }

  const serviceArea = await ServiceArea.findByIdAndUpdate(
    id,
    { isActive: false },
    { new: true },
  );

  if (!serviceArea) {
    throw new AppError("Service area not found", 404);
  }

  return serviceArea;
};

const deleteServiceArea = async (id: string) => {
  if (!mongoose.isValidObjectId(id)) {
    throw new AppError("Invalid service area ID", 400);
  }

  const serviceArea = await ServiceArea.findById(id);

  if (!serviceArea) {
    throw new AppError("Service area not found", 404);
  }

  // Prevent deletion if collection requests reference this area.
  const hasRequests = await CollectionRequest.exists({
    serviceAreaId: id,
  });

  if (hasRequests) {
    throw new AppError(
      "This service area has collection request history. Deactivate it instead.",
      409,
    );
  }

  await ServiceArea.findByIdAndDelete(id);

  return {
    id,
    message: "Service area deleted successfully.",
  };
};

export default {
  createServiceArea,
  getActiveServiceAreas,
  getAllServiceAreas,
  getServiceAreaById,
  updateServiceArea,
  deactivateServiceArea,
  deleteServiceArea,
};

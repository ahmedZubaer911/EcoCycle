import type { RequestHandler } from "express";
import serviceAreaService from "./service-area.service.js";
import {
  createServiceAreaSchema,
  updateServiceAreaSchema,
} from "./service-area.validation.js";

const createServiceAreaController: RequestHandler = async (req, res, next) => {
  try {
    const validatedData = createServiceAreaSchema.parse(req.body);
    const result = await serviceAreaService.createServiceArea(validatedData);

    res.status(201).json({
      success: true,
      message: "Service area created successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

const getActiveServiceAreasController: RequestHandler = async (
  _req,
  res,
  next,
) => {
  try {
    const result = await serviceAreaService.getActiveServiceAreas();

    res.status(200).json({
      success: true,
      message: "Active service areas retrieved successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

const getAllServiceAreasController: RequestHandler = async (
  _req,
  res,
  next,
) => {
  try {
    const result = await serviceAreaService.getAllServiceAreas();

    res.status(200).json({
      success: true,
      message: "Service areas retrieved successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

const getServiceAreaByIdController: RequestHandler = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (typeof id !== "string") {
      throw new Error("Invalid service area ID");
    }

    const result = await serviceAreaService.getServiceAreaById(id);

    res.status(200).json({
      success: true,
      message: "Service area retrieved successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

const updateServiceAreaController: RequestHandler = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (typeof id !== "string") {
      throw new Error("Invalid service area ID");
    }

    const validatedData = updateServiceAreaSchema.parse(req.body);
    const result = await serviceAreaService.updateServiceArea(
      id,
      validatedData,
    );

    res.status(200).json({
      success: true,
      message: "Service area updated successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

const deactivateServiceAreaController: RequestHandler = async (
  req,
  res,
  next,
) => {
  try {
    const { id } = req.params;

    if (typeof id !== "string") {
      throw new Error("Invalid service area ID");
    }

    const result = await serviceAreaService.deactivateServiceArea(id);

    res.status(200).json({
      success: true,
      message: "Service area deactivated successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

const deleteServiceAreaController: RequestHandler = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (typeof id !== "string") {
      throw new Error("Invalid service area ID");
    }

    const result = await serviceAreaService.deleteServiceArea(id);

    res.status(200).json({
      success: true,
      message: result.message,
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

export default {
  createServiceAreaController,
  getActiveServiceAreasController,
  getAllServiceAreasController,
  getServiceAreaByIdController,
  updateServiceAreaController,
  deactivateServiceAreaController,
  deleteServiceAreaController,
};

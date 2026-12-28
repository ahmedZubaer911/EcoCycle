import mongoose from "mongoose";
import { randomUUID } from "node:crypto";

import CollectionRequest, {
  REQUEST_STATUSES,
} from "./collection-request.model.js";

import Category from "../categories/category.model.js";
import ServiceArea from "../service-areas/service-area.model.js";

import AppError from "../../utils/AppError.js";

import type { CreateCollectionRequestInput } from "./collection-request.validation.js";

interface AuthenticatedCustomer {
  id: string;
  name: string;
  email: string;
  phoneNumber: string;
}

export const createCollectionRequest = async (
  customer: AuthenticatedCustomer,
  input: CreateCollectionRequestInput,
) => {
  // 1. Verify that the selected categories are valid and active.
  const categoryIds = input.categories.map((item) => item.categoryId);

  if (categoryIds.some((id) => !mongoose.isValidObjectId(id))) {
    throw new AppError("One or more category IDs are invalid.", 400);
  }

  // Prevent duplicate category selections in one request.
  if (new Set(categoryIds).size !== categoryIds.length) {
    throw new AppError("A category cannot be selected more than once.", 400);
  }

  const categories = await Category.find({
    _id: { $in: categoryIds },
    isActive: true,
  }).lean();

  if (categories.length !== categoryIds.length) {
    throw new AppError("One or more selected categories are unavailable.", 400);
  }

  // 2. Verify the selected service area.
  if (!mongoose.isValidObjectId(input.serviceAreaId)) {
    throw new AppError("Invalid service area.", 400);
  }

  const serviceArea = await ServiceArea.findOne({
    _id: input.serviceAreaId,
    isActive: true,
  }).lean();

  if (!serviceArea) {
    throw new AppError("The selected service area is unavailable.", 400);
  }

  // 3. Create category snapshots and calculate the estimated fee.
  const categorySnapshots = input.categories.map((selected) => {
    const category = categories.find(
      (item) => item._id.toString() === selected.categoryId,
    );

    if (!category || typeof category.pricePerKg !== "number") {
      throw new AppError(
        "A selected category does not have a valid price per kg.",
        400,
      );
    }

    return {
      categoryId: category._id.toString(),
      categoryName: category.name,
      pricePerKg: category.pricePerKg,
      estimatedWeight: selected.estimatedWeight,
    };
  });

  const estimatedFee = categorySnapshots.reduce(
    (total, item) => total + item.estimatedWeight * item.pricePerKg,
    0,
  );

  // 4. Generate a unique request number.
  const requestNumber = `ECO-${randomUUID().slice(0, 8).toUpperCase()}`;

  // 5. Save the request.
  const collectionRequest = await CollectionRequest.create({
    requestNumber,

    customerId: customer.id,
    customerName: customer.name,
    customerEmail: customer.email,
    customerPhone: customer.phoneNumber,

    categories: categorySnapshots,

    description: input.description,
    wasteImage: input.wasteImage,

    pickupAddress: input.pickupAddress,
    city: input.city,
    serviceAreaId: serviceArea._id.toString(),
    serviceAreaName: serviceArea.name,

    preferredDate: input.preferredDate,
    preferredTimeSlot: input.preferredTimeSlot,

    instructions: input.instructions,

    status: REQUEST_STATUSES.REQUESTED,
    paymentStatus: "UNPAID",

    estimatedFee: Number(estimatedFee.toFixed(2)),
    amountPaid: 0,

    recyclingStatus: "PENDING",
  });

  return collectionRequest;
};

export const getCustomerDashboardStats = async (customerId: string) => {
  // Always restrict the query to the authenticated customer.
  const requests = await CollectionRequest.find({ customerId })
    .select(
      "requestNumber categories status estimatedFee finalFee amountPaid paymentStatus createdAt preferredDate",
    )
    .sort({ createdAt: -1 })
    .lean();

  const totalRequests = requests.length;

  const pendingRequests = requests.filter(
    (request) => request.status === REQUEST_STATUSES.REQUESTED,
  ).length;

  const scheduledPickups = requests.filter(
    (request) => request.status === REQUEST_STATUSES.SCHEDULED,
  ).length;

  const completedCollections = requests.filter(
    (request) => request.status === REQUEST_STATUSES.COMPLETED,
  ).length;

  const totalWasteCollected = requests.reduce((total, request) => {
    const actualWeight = request.categories.reduce(
      (categoryTotal, category) => categoryTotal + (category.actualWeight ?? 0),
      0,
    );

    return total + actualWeight;
  }, 0);

  const totalAmountPaid = requests.reduce(
    (total, request) => total + (request.amountPaid ?? 0),
    0,
  );

  // Count requests by status for the status overview.
  const requestStatusOverview = requests.reduce<Record<string, number>>(
    (overview, request) => {
      overview[request.status] = (overview[request.status] ?? 0) + 1;
      return overview;
    },
    {},
  );

  // Only the five most recent requests are returned.
  const recentRequests = requests.slice(0, 5).map((request) => ({
    requestNumber: request.requestNumber,
    status: request.status,
    estimatedFee: request.estimatedFee,
    preferredDate: request.preferredDate,
    createdAt: request.createdAt,
    categories: request.categories.map((category) => ({
      categoryName: category.categoryName,
      estimatedWeight: category.estimatedWeight,
    })),
  }));

  return {
    summary: {
      totalRequests,
      pendingRequests,
      scheduledPickups,
      completedCollections,
      totalWasteCollected: Number(totalWasteCollected.toFixed(2)),
      totalAmountPaid: Number(totalAmountPaid.toFixed(2)),
    },
    requestStatusOverview,
    recentRequests,
  };
};

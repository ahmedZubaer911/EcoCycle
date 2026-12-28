import mongoose from "mongoose";
import { randomUUID } from "node:crypto";

import CollectionRequest, {
  REQUEST_STATUSES,
} from "./collection-request.model.js";

import Category from "../categories/category.model.js";
import ServiceArea from "../service-areas/service-area.model.js";

import AppError from "../../utils/AppError.js";
import { authDatabase } from "../../config/auth-db.js";

import type { CreateCollectionRequestInput } from "./collection-request.validation.js";

interface AuthenticatedCustomer {
  id: string;
  name: string;
  email: string;
  phoneNumber: string;
}

interface AdminRequestFilters {
  search?: string;
  status?: string;
  paymentStatus?: string;
}

const PAYMENT_STATUSES = [
  "UNPAID",
  "PENDING",
  "PAID",
  "FAILED",
  "REFUNDED",
] as const;

const getActiveOperator = async (operatorId: string) => {
  if (!operatorId || !mongoose.isValidObjectId(operatorId)) {
    throw new AppError("Invalid Operator ID.", 400);
  }

  const operator = await authDatabase.collection("user").findOne({
    _id: new mongoose.Types.ObjectId(operatorId),
    role: "OPERATOR",
    banned: { $ne: true },
    isActive: { $ne: false },
  });

  if (!operator) {
    throw new AppError("Active Operator not found.", 404);
  }

  return operator;
};

// CUSTOMER: Create a collection request.
export const createCollectionRequest = async (
  customer: AuthenticatedCustomer,
  input: CreateCollectionRequestInput,
) => {
  const categoryIds = input.categories.map((item) => item.categoryId);

  if (categoryIds.some((id) => !mongoose.isValidObjectId(id))) {
    throw new AppError("One or more category IDs are invalid.", 400);
  }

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

  const requestNumber = `ECO-${randomUUID().slice(0, 8).toUpperCase()}`;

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

// CUSTOMER: Get dashboard statistics.
export const getCustomerDashboardStats = async (customerId: string) => {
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
    const categoryWeight = request.categories.reduce(
      (categoryTotal: number, category: { actualWeight?: number }) => {
        return categoryTotal + (category.actualWeight ?? 0);
      },
      0,
    );

    return total + categoryWeight;
  }, 0);

  const totalAmountPaid = requests.reduce(
    (total, request) => total + (request.amountPaid ?? 0),
    0,
  );

  const requestStatusOverview = requests.reduce<Record<string, number>>(
    (overview, request) => {
      overview[request.status] = (overview[request.status] ?? 0) + 1;
      return overview;
    },
    {},
  );

  const recentRequests = requests.slice(0, 5).map((request) => ({
    requestNumber: request.requestNumber,
    status: request.status,
    estimatedFee: request.estimatedFee,
    preferredDate: request.preferredDate,
    createdAt: request.createdAt,
    categories: request.categories.map(
      (category: { categoryName: string; estimatedWeight: number }) => ({
        categoryName: category.categoryName,
        estimatedWeight: category.estimatedWeight,
      }),
    ),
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

// ADMIN: Get all requests with search and filters.
export const getAllCollectionRequests = async (
  filters: AdminRequestFilters,
) => {
  const query: Record<string, unknown> = {};

  if (filters.search?.trim()) {
    const search = filters.search.trim();

    query.$or = [
      { requestNumber: { $regex: search, $options: "i" } },
      { customerName: { $regex: search, $options: "i" } },
      { customerEmail: { $regex: search, $options: "i" } },
    ];
  }

  if (filters.status) {
    if (
      !Object.values(REQUEST_STATUSES).includes(
        filters.status as (typeof REQUEST_STATUSES)[keyof typeof REQUEST_STATUSES],
      )
    ) {
      throw new AppError("Invalid request status.", 400);
    }

    query.status = filters.status;
  }

  if (filters.paymentStatus) {
    if (
      !PAYMENT_STATUSES.includes(
        filters.paymentStatus as (typeof PAYMENT_STATUSES)[number],
      )
    ) {
      throw new AppError("Invalid payment status.", 400);
    }

    query.paymentStatus = filters.paymentStatus;
  }

  return CollectionRequest.find(query).sort({ createdAt: -1 }).lean();
};

// ADMIN: Approve a request and assign an Operator.
export const approveCollectionRequest = async (
  requestId: string,
  operatorId: string,
) => {
  if (!mongoose.isValidObjectId(requestId)) {
    throw new AppError("Invalid collection request ID.", 400);
  }

  const request = await CollectionRequest.findById(requestId);

  if (!request) {
    throw new AppError("Collection request not found.", 404);
  }

  if (request.status !== REQUEST_STATUSES.REQUESTED) {
    throw new AppError(
      "Only requested collection requests can be approved.",
      400,
    );
  }

  const operator = await getActiveOperator(operatorId);

  request.assignedOperatorId = String(operator._id);
  request.status = REQUEST_STATUSES.APPROVED;

  await request.save();

  return request;
};

// ADMIN: Reject a request with a reason.
export const rejectCollectionRequest = async (
  requestId: string,
  reason: string,
) => {
  if (!mongoose.isValidObjectId(requestId)) {
    throw new AppError("Invalid collection request ID.", 400);
  }

  const request = await CollectionRequest.findById(requestId);

  if (!request) {
    throw new AppError("Collection request not found.", 404);
  }

  const restrictedStatuses = [
    REQUEST_STATUSES.COLLECTED,
    REQUEST_STATUSES.AWAITING_PAYMENT,
    REQUEST_STATUSES.COMPLETED,
    REQUEST_STATUSES.CANCELLED,
  ];

  if (restrictedStatuses.includes(request.status as never)) {
    throw new AppError("This request can no longer be rejected.", 400);
  }

  if (!reason.trim()) {
    throw new AppError("A rejection reason is required.", 400);
  }

  request.status = REQUEST_STATUSES.REJECTED;
  request.rejectionReason = reason.trim();

  await request.save();

  return request;
};

// ADMIN: Reassign an Operator before collection starts.
export const reassignCollectionRequest = async (
  requestId: string,
  operatorId: string,
) => {
  if (!mongoose.isValidObjectId(requestId)) {
    throw new AppError("Invalid collection request ID.", 400);
  }

  const request = await CollectionRequest.findById(requestId);

  if (!request) {
    throw new AppError("Collection request not found.", 404);
  }

  const allowedStatuses = [
    REQUEST_STATUSES.APPROVED,
    REQUEST_STATUSES.SCHEDULED,
  ];

  if (!allowedStatuses.includes(request.status as never)) {
    throw new AppError(
      "Operator can only be reassigned before collection starts.",
      400,
    );
  }

  const operator = await getActiveOperator(operatorId);

  request.assignedOperatorId = String(operator._id);

  await request.save();

  return request;
};

// ADMIN: Get active Operators for request assignment.
export const getActiveOperators = async () => {
  const operators = await authDatabase
    .collection("user")
    .find({
      role: "OPERATOR",
      banned: { $ne: true },
      isActive: { $ne: false },
    })
    .project({
      name: 1,
      email: 1,
      phoneNumber: 1,
      serviceAreaIds: 1,
    })
    .toArray();

  return operators.map((operator) => ({
    id: String(operator._id),
    name: operator.name,
    email: operator.email,
    phoneNumber: operator.phoneNumber ?? "",
    serviceAreaIds: operator.serviceAreaIds ?? [],
  }));
};

export const deleteServiceArea = async (id: string) => {
  if (!mongoose.isValidObjectId(id)) {
    throw new AppError("Invalid service area ID", 400);
  }

  const serviceArea = await ServiceArea.findById(id);

  if (!serviceArea) {
    throw new AppError("Service area not found", 404);
  }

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

  return { id, message: "Service area deleted successfully." };
};

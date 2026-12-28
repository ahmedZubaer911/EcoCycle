import { auth } from "../../config/auth.js";
import type { CreateOperatorInput, UpdateOperatorInput } from "./user.validation.js";
import type { UpdateProfileInput } from "./user.validation.js";
import { authDatabase } from "../../config/auth-db.js";
import { ObjectId } from "mongodb";
import AppError from "../../utils/AppError.js";
import ServiceArea from "../service-areas/service-area.model.js";
import type { AssignOperatorServiceAreasInput } from "./user.validation.js";
import CollectionRequest from "../collection-requests/collection-request.model.js";

const createOperator = async (input: CreateOperatorInput, headers: Headers) => {
  const { name, email, password, phoneNumber } = input;

  const result = await auth.api.createUser({
    body: {
      name,
      email,
      password,
      role: "OPERATOR",
      data: {
        phoneNumber,
        isActive: true,
        serviceAreaIds: [],
      },
    },
    headers,
  });

  return result;
};

const getMyProfile = async (headers: Headers) => {
  const session = await auth.api.getSession({
    headers,
  });

  if (!session) {
    throw new Error("User session not found");
  }

  return session.user;
};

const updateMyProfile = async (input: UpdateProfileInput, headers: Headers) => {
  const result = await auth.api.updateUser({
    body: input,
    headers,
  });

  return result;
};

const getOperators = async (
  search = "",
  status: "ALL" | "ACTIVE" | "INACTIVE" = "ALL",
) => {
  const usersCollection = authDatabase.collection("user");

  const query: Record<string, unknown> = {
    role: "OPERATOR",
  };

  // Search by Operator name or email
  if (search.trim()) {
    const escapedSearch = search.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

    query.$or = [
      { name: { $regex: escapedSearch, $options: "i" } },
      { email: { $regex: escapedSearch, $options: "i" } },
    ];
  }

  // Existing Operators without isActive are treated as active
  if (status === "ACTIVE") {
    query.$and = [
      {
        $or: [{ isActive: true }, { isActive: { $exists: false } }],
      },
    ];
  } else if (status === "INACTIVE") {
    query.isActive = false;
  }

  const operators = await usersCollection
    .find(query, {
      projection: {
        name: 1,
        email: 1,
        phoneNumber: 1,
        address: 1,
        isActive: 1,
        serviceAreaIds: 1,
        createdAt: 1,
      },
    })
    .sort({ createdAt: -1 })
    .toArray();

  return operators.map((operator) => ({
    id: String(operator._id),
    name: operator.name,
    email: operator.email,
    phoneNumber: operator.phoneNumber ?? "",
    address: operator.address ?? "",
    isActive: operator.isActive !== false,
    serviceAreaIds: operator.serviceAreaIds ?? [],
    createdAt: operator.createdAt,
  }));
};

const getOperatorDetails = async (operatorId: string) => {
  if (!ObjectId.isValid(operatorId)) {
    throw new AppError("Invalid Operator ID.", 400);
  }

  const operatorObjectId = new ObjectId(operatorId);
  const usersCollection = authDatabase.collection("user");

  // Find the Operator account.
  const operator = await usersCollection.findOne({
    _id: operatorObjectId,
    role: "OPERATOR",
  });

  if (!operator) {
    throw new AppError("Operator not found.", 404);
  }

  const serviceAreaIds: string[] = operator.serviceAreaIds ?? [];

  // Fetch assigned service areas.
  const serviceAreas = serviceAreaIds.length
    ? await ServiceArea.find({
        _id: {
          $in: serviceAreaIds
            .filter((id) => ObjectId.isValid(id))
            .map((id) => new ObjectId(id)),
        },
      })
        .select("name city district isActive")
        .lean()
    : [];

  // Common filter for this Operator's requests.
  const requestFilter = {
    assignedOperatorId: operatorId,
  };

  // Fetch statistics and recent requests from MongoDB.
  const [
    totalAssignedRequests,
    completedRequests,
    pendingRequests,
    wasteStatistics,
    recentRequests,
  ] = await Promise.all([
    CollectionRequest.countDocuments(requestFilter),

    CollectionRequest.countDocuments({
      ...requestFilter,
      status: "COMPLETED",
    }),

    CollectionRequest.countDocuments({
      ...requestFilter,
      status: { $in: ["APPROVED", "SCHEDULED"] },
    }),

    CollectionRequest.aggregate([
      { $match: requestFilter },
      { $unwind: "$categories" },
      {
        $group: {
          _id: null,
          totalWasteCollected: {
            $sum: { $ifNull: ["$categories.actualWeight", 0] },
          },
          totalRecycledWaste: {
            $sum: { $ifNull: ["$categories.recyclableWeight", 0] },
          },
        },
      },
    ]),

    CollectionRequest.find(requestFilter)
      .select(
        "requestNumber customerName status paymentStatus categories preferredDate scheduledDate collectionDate pickupAddress city createdAt",
      )
      .sort({ createdAt: -1 })
      .limit(5)
      .lean(),
  ]);

  const wasteStats = wasteStatistics[0] ?? {
    totalWasteCollected: 0,
    totalRecycledWaste: 0,
  };

  return {
    operator: {
      id: String(operator._id),
      name: operator.name,
      email: operator.email,
      phoneNumber: operator.phoneNumber ?? "",
      isActive: operator.isActive !== false,
      serviceAreaIds,
      createdAt: operator.createdAt,
    },

    serviceAreas: serviceAreas.map((area) => ({
      id: String(area._id),
      name: area.name,
      city: area.city,
      district: area.district,
      isActive: area.isActive,
    })),

    statistics: {
      totalAssignedRequests,
      completedRequests,
      pendingRequests,
      totalWasteCollected: wasteStats.totalWasteCollected,
      totalRecycledWaste: wasteStats.totalRecycledWaste,
    },

    recentRequests,
  };
};

const updateOperator = async (
  operatorId: string,
  input: UpdateOperatorInput,
) => {
  if (!ObjectId.isValid(operatorId)) {
    throw new AppError("Invalid Operator ID.", 400);
  }

  const usersCollection = authDatabase.collection("user");
  const operatorObjectId = new ObjectId(operatorId);

  const operator = await usersCollection.findOne({
    _id: operatorObjectId,
    role: "OPERATOR",
  });

  if (!operator) {
    throw new AppError("Operator not found.", 404);
  }

  await usersCollection.updateOne(
    { _id: operatorObjectId, role: "OPERATOR" },
    { $set: input },
  );

  return {
    id: operatorId,
    name: input.name ?? operator.name,
    email: operator.email,
    phoneNumber: input.phoneNumber ?? operator.phoneNumber ?? "",
    address: input.address ?? operator.address ?? "",
  };
};

const updateOperatorStatus = async (operatorId: string, isActive: boolean) => {
  if (!ObjectId.isValid(operatorId)) {
    throw new AppError("Invalid Operator ID.", 400);
  }

  const usersCollection = authDatabase.collection("user");

  const id = new ObjectId(operatorId);

  const operator = await usersCollection.findOne({
    _id: id,
    role: "OPERATOR",
  });

  if (!operator) {
    throw new AppError("Operator not found.", 404);
  }

  await usersCollection.updateOne(
    { _id: operator._id, role: "OPERATOR" },
    {
      $set: {
        isActive,
      },
    },
  );

  return {
    id: String(operator._id),
    name: operator.name,
    email: operator.email,
    isActive,
  };
};

const assignOperatorServiceAreas = async (
  operatorId: string,
  input: AssignOperatorServiceAreasInput,
) => {
  if (!ObjectId.isValid(operatorId)) {
    throw new AppError("Invalid Operator ID.", 400);
  }

  const usersCollection = authDatabase.collection("user");
  const operatorObjectId = new ObjectId(operatorId);

  const operator = await usersCollection.findOne({
    _id: operatorObjectId,
    role: "OPERATOR",
  });

  if (!operator) {
    throw new AppError("Operator not found.", 404);
  }

  const { serviceAreaIds } = input;

  // Verify that every selected service area exists and is active.
  const activeAreas = await ServiceArea.find({
    _id: { $in: serviceAreaIds.map((id) => new ObjectId(id)) },
    isActive: true,
  }).select("_id");

  if (activeAreas.length !== serviceAreaIds.length) {
    throw new AppError(
      "One or more selected service areas are invalid or inactive.",
      400,
    );
  }

  await usersCollection.updateOne(
    { _id: operatorObjectId, role: "OPERATOR" },
    { $set: { serviceAreaIds } },
  );

  return {
    id: String(operator._id),
    name: operator.name,
    email: operator.email,
    serviceAreaIds,
  };
};

const deleteOperator = async (operatorId: string) => {
  if (!ObjectId.isValid(operatorId)) {
    throw new AppError("Invalid Operator ID.", 400);
  }

  const operatorObjectId = new ObjectId(operatorId);
  const usersCollection = authDatabase.collection("user");

  const operator = await usersCollection.findOne({
    _id: operatorObjectId,
    role: "OPERATOR",
  });

  if (!operator) {
    throw new AppError("Operator not found.", 404);
  }

  // Prevent deletion if the Operator has collection request history.
  const hasRequests = await CollectionRequest.exists({
    assignedOperatorId: operatorId,
  });

  if (hasRequests) {
    throw new AppError(
      "This Operator has collection request records. Deactivate the account instead.",
      409,
    );
  }

  await usersCollection.deleteOne({
    _id: operatorObjectId,
    role: "OPERATOR",
  });

  return {
    id: operatorId,
    name: operator.name,
    email: operator.email,
  };
};

export default {
  createOperator,
  getMyProfile,
  updateMyProfile,
  getOperators,
  getOperatorDetails,
  updateOperatorStatus,
  assignOperatorServiceAreas,
  deleteOperator,
  updateOperator,
};

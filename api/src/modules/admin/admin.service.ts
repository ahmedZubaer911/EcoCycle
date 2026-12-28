import { authDatabase } from "../../config/auth-db.js";
import CollectionRequest, {
  REQUEST_STATUSES,
} from "../collection-requests/collection-request.model.js";

export const getAdminDashboardStats = async () => {
  const usersCollection = authDatabase.collection("user");

  // User statistics
  const [
    totalCustomers,
    totalOperators,
    totalCollectionRequests,
    pendingRequests,
    scheduledPickups,
    completedRequests,
  ] = await Promise.all([
    usersCollection.countDocuments({ role: "CUSTOMER" }),
    usersCollection.countDocuments({
      role: "OPERATOR",
      banned: { $ne: true },
    }),
    CollectionRequest.countDocuments(),
    CollectionRequest.countDocuments({
      status: REQUEST_STATUSES.REQUESTED,
    }),
    CollectionRequest.countDocuments({
      status: REQUEST_STATUSES.SCHEDULED,
    }),
    CollectionRequest.countDocuments({
      status: REQUEST_STATUSES.COMPLETED,
    }),
  ]);

  // Waste and revenue statistics
  const wasteStats = await CollectionRequest.aggregate([
    {
      $unwind: "$categories",
    },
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
  ]);

  const paymentStats = await CollectionRequest.aggregate([
    {
      $group: {
        _id: null,
        totalRevenue: {
          $sum: {
            $cond: [
              { $eq: ["$paymentStatus", "PAID"] },
              { $ifNull: ["$amountPaid", 0] },
              0,
            ],
          },
        },
      },
    },
  ]);

  const totalWasteCollected = wasteStats[0]?.totalWasteCollected ?? 0;
  const totalRecycledWaste = wasteStats[0]?.totalRecycledWaste ?? 0;
  const totalRevenue = paymentStats[0]?.totalRevenue ?? 0;

  // Monthly requests and revenue (last 6 months)
  const sixMonthsAgo = new Date();
  sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 5);
  sixMonthsAgo.setDate(1);
  sixMonthsAgo.setHours(0, 0, 0, 0);

  const monthlyStats = await CollectionRequest.aggregate([
    {
      $match: {
        createdAt: { $gte: sixMonthsAgo },
      },
    },
    {
      $group: {
        _id: {
          year: { $year: "$createdAt" },
          month: { $month: "$createdAt" },
        },
        requests: { $sum: 1 },
        revenue: {
          $sum: {
            $cond: [
              { $eq: ["$paymentStatus", "PAID"] },
              { $ifNull: ["$amountPaid", 0] },
              0,
            ],
          },
        },
      },
    },
    {
      $sort: {
        "_id.year": 1,
        "_id.month": 1,
      },
    },
  ]);

  // Waste category distribution
  const categoryDistribution = await CollectionRequest.aggregate([
    { $unwind: "$categories" },
    {
      $group: {
        _id: "$categories.categoryName",
        weight: {
          $sum: { $ifNull: ["$categories.actualWeight", 0] },
        },
      },
    },
    { $sort: { weight: -1 } },
  ]);

  // Recycled vs non-recycled waste
  const nonRecycledWaste = Math.max(
    0,
    totalWasteCollected - totalRecycledWaste,
  );

  // Request status distribution
  const statusDistribution = await CollectionRequest.aggregate([
    {
      $group: {
        _id: "$status",
        count: { $sum: 1 },
      },
    },
    { $sort: { count: -1 } },
  ]);

  return {
    summary: {
      totalCustomers,
      totalOperators,
      totalCollectionRequests,
      pendingRequests,
      scheduledPickups,
      completedRequests,
      totalWasteCollected: Number(totalWasteCollected.toFixed(2)),
      totalRecycledWaste: Number(totalRecycledWaste.toFixed(2)),
      totalRevenue: Number(totalRevenue.toFixed(2)),
    },
    monthlyStats: monthlyStats.map((item) => ({
      year: item._id.year,
      month: item._id.month,
      requests: item.requests,
      revenue: Number(item.revenue.toFixed(2)),
    })),
    categoryDistribution: categoryDistribution.map((item) => ({
      categoryName: item._id,
      weight: Number(item.weight.toFixed(2)),
    })),
    recyclingDistribution: {
      recycled: Number(totalRecycledWaste.toFixed(2)),
      nonRecycled: Number(nonRecycledWaste.toFixed(2)),
    },
    statusDistribution: statusDistribution.map((item) => ({
      status: item._id,
      count: item.count,
    })),
  };
};

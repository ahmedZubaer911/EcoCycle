"use client";

import { useCallback, useEffect, useState } from "react";
import {
  Users,
  UserRoundCog,
  ClipboardList,
  Clock,
  CalendarCheck,
  CheckCircle2,
  Scale,
  Recycle,
  Wallet,
  TrendingUp,
  RefreshCw,
  AlertCircle,
} from "lucide-react";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
} from "recharts";

import DashboardLayout from "@/components/dashboard/shared/DashboardLayout";
import { authClient } from "@/lib/auth-client";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

interface DashboardStats {
  summary: {
    totalCustomers: number;
    totalOperators: number;
    totalCollectionRequests: number;
    pendingRequests: number;
    scheduledPickups: number;
    completedRequests: number;
    totalWasteCollected: number;
    totalRecycledWaste: number;
    totalRevenue: number;
  };
  monthlyStats: {
    year: number;
    month: number;
    requests: number;
    revenue: number;
  }[];
  categoryDistribution: {
    categoryName: string;
    weight: number;
  }[];
  recyclingDistribution: {
    recycled: number;
    nonRecycled: number;
  };
  statusDistribution: {
    status: string;
    count: number;
  }[];
}

const summaryCards = [
  {
    title: "Total Customers",
    key: "totalCustomers",
    icon: Users,
    description: "Registered customers",
  },
  {
    title: "Total Operators",
    key: "totalOperators",
    icon: UserRoundCog,
    description: "Active operators",
  },
  {
    title: "Collection Requests",
    key: "totalCollectionRequests",
    icon: ClipboardList,
    description: "All requests",
  },
  {
    title: "Pending Requests",
    key: "pendingRequests",
    icon: Clock,
    description: "Awaiting approval",
  },
  {
    title: "Scheduled Pickups",
    key: "scheduledPickups",
    icon: CalendarCheck,
    description: "Scheduled collections",
  },
  {
    title: "Completed Requests",
    key: "completedRequests",
    icon: CheckCircle2,
    description: "Successfully completed",
  },
  {
    title: "Waste Collected",
    key: "totalWasteCollected",
    icon: Scale,
    description: "Total collected weight",
    suffix: " kg",
  },
  {
    title: "Recycled Waste",
    key: "totalRecycledWaste",
    icon: Recycle,
    description: "Total recycled weight",
    suffix: " kg",
  },
  {
    title: "Total Revenue",
    key: "totalRevenue",
    icon: Wallet,
    description: "Revenue from paid requests",
    prefix: "৳",
  },
] as const;

const STATUS_CHART_COLORS: Record<string, string> = {
  REQUESTED: "#f59e0b",
  APPROVED: "#2563eb",
  SCHEDULED: "#6366f1",
  COLLECTED: "#0891b2",
  AWAITING_PAYMENT: "#f97316",
  COMPLETED: "#16a34a",
  REJECTED: "#dc2626",
  CANCELLED: "#64748b",
};

const formatNumber = (value: number) =>
  new Intl.NumberFormat("en-BD", {
    maximumFractionDigits: 2,
  }).format(value);

const formatCurrency = (value: number) => `৳${formatNumber(value)}`;

function EmptyState({ message }: { message: string }) {
  return (
    <div className="flex min-h-36 items-center justify-center rounded-xl border border-dashed border-gray-300 px-4 text-center text-sm text-gray-500 dark:border-gray-700 dark:text-gray-400">
      {message}
    </div>
  );
}

export default function AdminDashboard() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchDashboard = useCallback(async () => {
    try {
      setIsLoading(true);
      setError("");

      if (!API_URL) {
        throw new Error("API URL is not configured.");
      }

      const tokenResult = await authClient.token();
      const token = tokenResult.data?.token;

      if (!token) {
        throw new Error(
          "Authentication token is unavailable. Please log in again.",
        );
      }

      const response = await fetch(`${API_URL}/api/admin/dashboard`, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
        },
        credentials: "include",
        cache: "no-store",
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.message || "Failed to load dashboard statistics.",
        );
      }

      setStats(result.data);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong while loading the dashboard.",
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;

    void Promise.resolve().then(() => {
      if (!cancelled) {
        void fetchDashboard();
      }
    });

    return () => {
      cancelled = true;
    };
  }, [fetchDashboard]);

  const summary = stats?.summary;

  return (
    <DashboardLayout
      role="ADMIN"
      title="Dashboard Overview"
      description="Monitor EcoCycle's collection and recycling activities."
    >
      <div className="space-y-8">
        {error && (
          <div className="flex flex-col gap-3 rounded-xl border border-red-200 bg-red-50 p-4 dark:border-red-900 dark:bg-red-950/30 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-3 text-sm text-red-700 dark:text-red-300">
              <AlertCircle size={20} />
              <span>{error}</span>
            </div>

            <button
              onClick={fetchDashboard}
              className="flex items-center gap-2 self-start rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-red-700 sm:self-auto"
            >
              <RefreshCw size={15} />
              Retry
            </button>
          </div>
        )}

        {/* Summary Cards */}
        <section>
          <div className="mb-5 flex items-center justify-between">
            <div>
              <h2 className="text-lg font-semibold">Platform Overview</h2>
              <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                Live statistics from the database
              </p>
            </div>

            <button
              onClick={fetchDashboard}
              disabled={isLoading}
              className="flex items-center gap-2 rounded-lg border border-gray-200 px-3 py-2 text-sm transition hover:bg-gray-100 disabled:opacity-50 dark:border-gray-700 dark:hover:bg-gray-800"
            >
              <RefreshCw
                size={15}
                className={isLoading ? "animate-spin" : ""}
              />
              Refresh
            </button>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {summaryCards.map((card) => {
              const Icon = card.icon;
              const value = summary?.[card.key];

              return (
                <div
                  key={card.key}
                  className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm transition-colors dark:border-gray-700 dark:bg-gray-800"
                >
                  <div className="flex items-center justify-between">
                    <div className="rounded-lg bg-green-100 p-3 text-green-700 dark:bg-green-900/40 dark:text-green-400">
                      <Icon size={22} />
                    </div>
                    <TrendingUp size={18} className="text-gray-400" />
                  </div>

                  <p className="mt-4 text-sm text-gray-500 dark:text-gray-400">
                    {card.title}
                  </p>

                  <p className="mt-1 text-2xl font-bold">
                    {isLoading
                      ? "..."
                      : value === undefined
                        ? "—"
                        : `${"prefix" in card ? card.prefix : ""}${formatNumber(value)}${"suffix" in card ? card.suffix : ""}`}
                  </p>

                  <p className="mt-1 text-xs text-gray-400 dark:text-gray-500">
                    {card.description}
                  </p>
                </div>
              );
            })}
          </div>
        </section>

        {/* Monthly Performance */}
        <section className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-700 dark:bg-gray-800">
          <div className="mb-6">
            <h2 className="font-semibold">Monthly Performance</h2>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Collection requests and revenue over the last six months
            </p>
          </div>

          {isLoading ? (
            <EmptyState message="Loading monthly statistics..." />
          ) : !stats?.monthlyStats.length ? (
            <EmptyState message="No monthly collection data available yet." />
          ) : (
            <div className="grid grid-cols-1 gap-8 xl:grid-cols-2">
              <div>
                <h3 className="mb-4 text-sm font-medium">
                  Collection Requests
                </h3>
                <ResponsiveContainer width="100%" height={280}>
                  <LineChart data={stats.monthlyStats}>
                    <CartesianGrid
                      strokeDasharray="3 3"
                      stroke="#9ca3af"
                      opacity={0.25}
                    />
                    <XAxis
                      dataKey="month"
                      tickFormatter={(month, index) =>
                        new Date(
                          stats.monthlyStats[index].year,
                          month - 1,
                        ).toLocaleString("en", { month: "short" })
                      }
                      tick={{ fill: "#9ca3af", fontSize: 12 }}
                    />
                    <YAxis
                      allowDecimals={false}
                      tick={{ fill: "#9ca3af", fontSize: 12 }}
                    />
                    <Tooltip />
                    <Line
                      type="monotone"
                      dataKey="requests"
                      name="Requests"
                      stroke="#16a34a"
                      strokeWidth={3}
                      dot={{ r: 4 }}
                      activeDot={{ r: 6 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>

              <div>
                <h3 className="mb-4 text-sm font-medium">Monthly Revenue</h3>
                <ResponsiveContainer width="100%" height={280}>
                  <BarChart data={stats.monthlyStats}>
                    <CartesianGrid
                      strokeDasharray="3 3"
                      stroke="#9ca3af"
                      opacity={0.25}
                    />
                    <XAxis
                      dataKey="month"
                      tickFormatter={(month, index) =>
                        new Date(
                          stats.monthlyStats[index].year,
                          month - 1,
                        ).toLocaleString("en", { month: "short" })
                      }
                      tick={{ fill: "#9ca3af", fontSize: 12 }}
                    />
                    <YAxis tick={{ fill: "#9ca3af", fontSize: 12 }} />
                    <Tooltip
                      formatter={(value) => formatCurrency(Number(value))}
                    />
                    <Bar
                      dataKey="revenue"
                      name="Revenue"
                      fill="#2563eb"
                      radius={[6, 6, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}
        </section>

        <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
          {/* Category Distribution */}
          <section className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-700 dark:bg-gray-800">
            <h2 className="font-semibold">Waste Category Distribution</h2>
            <p className="mb-5 text-sm text-gray-500 dark:text-gray-400">
              Collected waste weight by category
            </p>

            {isLoading ? (
              <EmptyState message="Loading category statistics..." />
            ) : !stats?.categoryDistribution.length ? (
              <EmptyState message="No collected category data available yet." />
            ) : (
              <ResponsiveContainer width="100%" height={300}>
                <BarChart
                  data={stats.categoryDistribution}
                  layout="vertical"
                  margin={{ left: 12, right: 20 }}
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke="#9ca3af"
                    opacity={0.25}
                  />
                  <XAxis
                    type="number"
                    tick={{ fill: "#9ca3af", fontSize: 12 }}
                  />
                  <YAxis
                    type="category"
                    dataKey="categoryName"
                    width={100}
                    tick={{ fill: "#9ca3af", fontSize: 12 }}
                  />
                  <Tooltip
                    formatter={(value) => `${formatNumber(Number(value))} kg`}
                  />
                  <Bar
                    dataKey="weight"
                    name="Collected Weight"
                    fill="#16a34a"
                    radius={[0, 6, 6, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            )}
          </section>

          {/* Recycling Distribution */}
          <section className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-700 dark:bg-gray-800">
            <h2 className="font-semibold">Recycling Overview</h2>
            <p className="mb-5 text-sm text-gray-500 dark:text-gray-400">
              Recycled vs. non-recycled waste
            </p>

            {isLoading ? (
              <EmptyState message="Loading recycling statistics..." />
            ) : !stats?.summary.totalWasteCollected ? (
              <EmptyState message="No collected waste data available yet." />
            ) : (
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={[
                      {
                        name: "Recycled",
                        value: stats.recyclingDistribution.recycled,
                      },
                      {
                        name: "Non-Recycled",
                        value: stats.recyclingDistribution.nonRecycled,
                      },
                    ]}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={65}
                    outerRadius={105}
                    paddingAngle={4}
                    label={({ name, percent }) =>
                      `${name} ${((percent ?? 0) * 100).toFixed(1)}%`
                    }
                  >
                    <Cell fill="#16a34a" />
                    <Cell fill="#f97316" />
                  </Pie>
                  <Tooltip
                    formatter={(value) => `${formatNumber(Number(value))} kg`}
                  />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            )}
          </section>
        </div>

        {/* Request Status Distribution */}
        <section className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-700 dark:bg-gray-800">
          <h2 className="font-semibold">Request Status Distribution</h2>
          <p className="mb-5 text-sm text-gray-500 dark:text-gray-400">
            Current status of all collection requests
          </p>

          {isLoading ? (
            <EmptyState message="Loading request status statistics..." />
          ) : !stats?.statusDistribution.length ? (
            <EmptyState message="No collection requests available yet." />
          ) : (
            <ResponsiveContainer width="100%" height={320}>
              <PieChart>
                <Pie
                  data={stats.statusDistribution.map((item) => ({
                    ...item,
                    name: item.status.replaceAll("_", " "),
                  }))}
                  dataKey="count"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  outerRadius={110}
                  label={({ name, percent }) =>
                    `${name} ${((percent ?? 0) * 100).toFixed(1)}%`
                  }
                >
                  {stats.statusDistribution.map((item) => (
                    <Cell
                      key={item.status}
                      fill={STATUS_CHART_COLORS[item.status] ?? "#64748b"}
                    />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          )}
        </section>
      </div>
    </DashboardLayout>
  );
}

"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  ClipboardList,
  Clock3,
  Leaf,
  MapPin,
  PackagePlus,
  RefreshCw,
  Wallet,
  Weight,
} from "lucide-react";

import { authClient } from "@/lib/auth-client";
import DashboardLayout from "@/components/dashboard/shared/DashboardLayout";

type UserRole = "ADMIN" | "OPERATOR" | "CUSTOMER";

const dashboardRoutes: Record<UserRole, string> = {
  ADMIN: "/admin/dashboard",
  OPERATOR: "/operator/dashboard",
  CUSTOMER: "/dashboard",
};

interface DashboardStats {
  summary: {
    totalRequests: number;
    pendingRequests: number;
    scheduledPickups: number;
    completedCollections: number;
    totalWasteCollected: number;
    totalAmountPaid: number;
  };
  requestStatusOverview: Record<string, number>;
  recentRequests: {
    requestNumber: string;
    status: string;
    estimatedFee: number;
    preferredDate: string;
    createdAt: string;
    categories: {
      categoryName: string;
      estimatedWeight: number;
    }[];
  }[];
}

const statusStyles: Record<string, string> = {
  REQUESTED: "bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300",
  APPROVED:
    "bg-indigo-100 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300",
  SCHEDULED:
    "bg-purple-100 text-purple-700 dark:bg-purple-950 dark:text-purple-300",
  COLLECTED: "bg-cyan-100 text-cyan-700 dark:bg-cyan-950 dark:text-cyan-300",
  AWAITING_PAYMENT:
    "bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300",
  COMPLETED:
    "bg-green-100 text-green-700 dark:bg-green-950 dark:text-green-300",
  REJECTED: "bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-300",
  CANCELLED: "bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300",
};

const formatStatus = (status: string) =>
  status
    .replaceAll("_", " ")
    .toLowerCase()
    .replace(/\b\w/g, (char) => char.toUpperCase());

const formatDate = (date: string) =>
  new Date(date).toLocaleDateString("en-BD", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

const formatCurrency = (amount: number) =>
  `৳ ${amount.toLocaleString("en-BD", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

export default function CustomerDashboard() {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();

  const user = session?.user as
    | {
        name: string;
        email: string;
        role?: UserRole;
      }
    | undefined;

  const [dashboardData, setDashboardData] = useState<DashboardStats | null>(
    null,
  );

  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    if (isPending) return;

    if (!session) {
      router.replace("/login");
      return;
    }

    if (user?.role && user.role !== "CUSTOMER") {
      router.replace(dashboardRoutes[user.role]);
    }
  }, [isPending, session, user?.role, router]);

  const fetchDashboardData = useCallback(async (signal: AbortSignal) => {
    try {
      const { data: tokenData, error: tokenError } = await authClient.token();

      if (tokenError || !tokenData?.token) {
        throw new Error("Unable to authenticate your dashboard request.");
      }

      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/collection-requests/customer/dashboard`,
        {
          method: "GET",
          headers: {
            Authorization: `Bearer ${tokenData.token}`,
          },
          credentials: "include",
          cache: "no-store",
          signal,
        },
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.message || "Unable to load dashboard information.",
        );
      }

      setDashboardData(result.data);
    } catch (err) {
      if (err instanceof Error && err.name === "AbortError") return;

      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong while loading your dashboard.",
      );
    } finally {
      if (!signal.aborted) {
        setIsLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    if (isPending || !session || user?.role !== "CUSTOMER") {
      return;
    }

    const controller = new AbortController();

    Promise.resolve().then(() => {
      if (!controller.signal.aborted) {
        void fetchDashboardData(controller.signal);
      }
    });

    return () => controller.abort();
  }, [isPending, session, user?.role, fetchDashboardData, reloadKey]);

  const quickActions = [
    {
      title: "Request a Pickup",
      description: "Schedule a waste collection from your location.",
      href: "/dashboard/request-pickup",
      icon: PackagePlus,
    },
    {
      title: "Browse Categories",
      description: "Explore accepted waste categories and pricing.",
      href: "/waste-categories",
      icon: Leaf,
    },
    {
      title: "Service Areas",
      description: "Check whether collection is available in your area.",
      href: "/services",
      icon: MapPin,
    },
  ];

  if (isPending || !session || user?.role !== "CUSTOMER") {
    return (
      <div className="flex min-h-[70vh] items-center justify-center bg-gray-50 dark:bg-gray-950">
        <div className="text-center">
          <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-green-600 border-t-transparent" />
          <p className="mt-4 text-sm text-gray-600 dark:text-gray-400">
            Checking your dashboard access...
          </p>
        </div>
      </div>
    );
  }

  const summary = dashboardData?.summary;

  const summaryCards = [
    {
      title: "Total Requests",
      value: summary?.totalRequests ?? 0,
      icon: ClipboardList,
      color: "blue",
    },
    {
      title: "Pending Requests",
      value: summary?.pendingRequests ?? 0,
      icon: Clock3,
      color: "amber",
    },
    {
      title: "Scheduled Pickups",
      value: summary?.scheduledPickups ?? 0,
      icon: CalendarDays,
      color: "purple",
    },
    {
      title: "Completed Collections",
      value: summary?.completedCollections ?? 0,
      icon: CheckCircle2,
      color: "green",
    },
    {
      title: "Total Waste Collected",
      value: `${(summary?.totalWasteCollected ?? 0).toLocaleString("en-BD")} kg`,
      icon: Weight,
      color: "emerald",
    },
    {
      title: "Total Amount Paid",
      value: formatCurrency(summary?.totalAmountPaid ?? 0),
      icon: Wallet,
      color: "orange",
    },
  ];

  const colorStyles: Record<string, string> = {
    blue: "bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-400",
    amber: "bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-400",
    purple:
      "bg-purple-100 text-purple-700 dark:bg-purple-950 dark:text-purple-400",
    green: "bg-green-100 text-green-700 dark:bg-green-950 dark:text-green-400",
    emerald:
      "bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-400",
    orange:
      "bg-orange-100 text-orange-700 dark:bg-orange-950 dark:text-orange-400",
  };

  return (
    <DashboardLayout
      role="CUSTOMER"
      title="Overview"
      description="Track your waste collection activities."
    >
      {/* Welcome Section */}
      <section className="overflow-hidden rounded-3xl bg-linear-to-br from-green-700 to-emerald-900 p-8 text-white shadow-lg sm:p-10">
        <div className="max-w-2xl">
          <p className="text-sm font-medium text-green-100">
            CUSTOMER DASHBOARD
          </p>

          <h2 className="mt-3 text-3xl font-bold sm:text-4xl">
            Welcome, {user.name}!
          </h2>

          <p className="mt-4 leading-relaxed text-green-50">
            Thank you for being part of EcoCycle. Together, we can make waste
            collection smarter and build a cleaner environment.
          </p>

          <Link
            href="/dashboard/request-pickup"
            className="mt-7 inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 font-semibold text-green-800 transition hover:bg-green-50"
          >
            Request a Pickup
            <ArrowRight size={18} />
          </Link>
        </div>
      </section>

      {/* Collection Overview */}
      <section className="mt-10">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <ClipboardList className="text-green-600" size={25} />
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
              Collection Overview
            </h2>
          </div>

          {!isLoading && (
            <button
              type="button"
              onClick={() => {
                setError("");
                setIsLoading(true);
                setReloadKey((previous) => previous + 1);
              }}
              className="inline-flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-50 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-300 dark:hover:bg-gray-800"
            >
              <RefreshCw size={15} />
              Refresh
            </button>
          )}
        </div>

        {isLoading ? (
          <div className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {Array.from({ length: 6 }).map((_, index) => (
              <div
                key={index}
                className="h-32 animate-pulse rounded-2xl bg-gray-200 dark:bg-gray-800"
              />
            ))}
          </div>
        ) : error ? (
          <div className="mt-5 rounded-2xl border border-red-200 bg-red-50 p-6 dark:border-red-900 dark:bg-red-950/30">
            <p className="font-semibold text-red-700 dark:text-red-400">
              Unable to load collection statistics
            </p>
            <p className="mt-2 text-sm text-red-600 dark:text-red-300">
              {error}
            </p>
            <button
              type="button"
              onClick={() => setReloadKey((previous) => previous + 1)}
              className="mt-4 rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-red-700"
            >
              Try Again
            </button>
          </div>
        ) : (
          <>
            {/* Summary Cards */}
            <div className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {summaryCards.map((card) => {
                const Icon = card.icon;

                return (
                  <div
                    key={card.title}
                    className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm transition-colors dark:border-gray-800 dark:bg-gray-900"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <p className="text-sm text-gray-500 dark:text-gray-400">
                          {card.title}
                        </p>
                        <h3 className="mt-3 text-2xl font-bold text-gray-900 dark:text-white">
                          {card.value}
                        </h3>
                      </div>

                      <div
                        className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${colorStyles[card.color]}`}
                      >
                        <Icon size={23} />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Request Status Overview */}
            <div className="mt-8 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-800 dark:bg-gray-900">
              <h3 className="text-lg font-bold text-gray-900 dark:text-white">
                Request Status Overview
              </h3>

              {Object.keys(dashboardData?.requestStatusOverview ?? {})
                .length === 0 ? (
                <p className="mt-4 text-sm text-gray-500 dark:text-gray-400">
                  No request activity to display yet.
                </p>
              ) : (
                <div className="mt-5 flex flex-wrap gap-3">
                  {Object.entries(
                    dashboardData?.requestStatusOverview ?? {},
                  ).map(([status, count]) => (
                    <div
                      key={status}
                      className="flex min-w-36 items-center justify-between gap-4 rounded-xl border border-gray-200 px-4 py-3 dark:border-gray-700"
                    >
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold ${statusStyles[status] ?? statusStyles.REQUESTED}`}
                      >
                        {formatStatus(status)}
                      </span>
                      <span className="text-lg font-bold text-gray-900 dark:text-white">
                        {count}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Recent Requests */}
            <div className="mt-8 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-800 dark:bg-gray-900">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h3 className="text-lg font-bold text-gray-900 dark:text-white">
                  Recent Collection Requests
                </h3>

                <Link
                  href="/dashboard/requests"
                  className="inline-flex items-center gap-2 text-sm font-semibold text-green-700 transition hover:text-green-800 dark:text-green-400 dark:hover:text-green-300"
                >
                  View All
                  <ArrowRight size={16} />
                </Link>
              </div>

              {!dashboardData?.recentRequests.length ? (
                <div className="py-10 text-center">
                  <ClipboardList size={38} className="mx-auto text-gray-400" />
                  <h4 className="mt-4 font-semibold text-gray-800 dark:text-gray-200">
                    No collection requests yet
                  </h4>
                  <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
                    Your recent collection requests will appear here.
                  </p>
                  <Link
                    href="/dashboard/request-pickup"
                    className="mt-5 inline-flex items-center gap-2 rounded-lg bg-green-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-green-800"
                  >
                    Create Your First Request
                    <ArrowRight size={16} />
                  </Link>
                </div>
              ) : (
                <div className="mt-5 space-y-4">
                  {dashboardData.recentRequests.map((request) => (
                    <div
                      key={request.requestNumber}
                      className="flex flex-col gap-4 rounded-xl border border-gray-200 p-4 transition hover:border-green-300 dark:border-gray-700 dark:hover:border-green-800 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div className="min-w-0">
                        <p className="font-semibold text-gray-900 dark:text-white">
                          {request.requestNumber}
                        </p>

                        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                          {request.categories
                            .map((category) => category.categoryName)
                            .join(", ")}
                        </p>

                        <p className="mt-2 text-xs text-gray-500 dark:text-gray-400">
                          Requested: {formatDate(request.createdAt)}
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-3 sm:justify-end">
                        <div className="text-left sm:text-right">
                          <span
                            className={`inline-block rounded-full px-3 py-1 text-xs font-semibold ${statusStyles[request.status] ?? statusStyles.REQUESTED}`}
                          >
                            {formatStatus(request.status)}
                          </span>
                          <p className="mt-2 text-sm font-semibold text-gray-900 dark:text-white">
                            {formatCurrency(request.estimatedFee)}
                          </p>
                        </div>

                        <Link
                          href={`/dashboard/requests/${request.requestNumber}`}
                          aria-label={`View ${request.requestNumber}`}
                          className="flex h-9 w-9 items-center justify-center rounded-lg bg-gray-100 text-gray-700 transition hover:bg-green-100 hover:text-green-700 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-green-950 dark:hover:text-green-400"
                        >
                          <ArrowRight size={18} />
                        </Link>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </>
        )}
      </section>

      {/* Quick Actions */}
      <section className="mt-10">
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
          Quick Actions
        </h2>

        <div className="mt-5 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {quickActions.map((action) => {
            const Icon = action.icon;

            return (
              <Link
                key={action.title}
                href={action.href}
                className="group rounded-2xl border border-gray-200 bg-white p-6 shadow-sm transition duration-300 hover:-translate-y-1 hover:border-green-300 hover:shadow-lg dark:border-gray-800 dark:bg-gray-900 dark:hover:border-green-700"
              >
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-green-100 text-green-700 dark:bg-green-950 dark:text-green-400">
                  <Icon size={24} />
                </div>

                <h3 className="mt-5 font-semibold text-gray-900 dark:text-white">
                  {action.title}
                </h3>

                <p className="mt-2 text-sm leading-relaxed text-gray-600 dark:text-gray-400">
                  {action.description}
                </p>

                <span className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-green-700 dark:text-green-400">
                  Explore
                  <ArrowRight
                    size={16}
                    className="transition-transform group-hover:translate-x-1"
                  />
                </span>
              </Link>
            );
          })}
        </div>
      </section>
    </DashboardLayout>
  );
}

"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Search,
  RefreshCw,
  ClipboardList,
  CheckCircle,
  XCircle,
  UserRound,
  Loader2,
} from "lucide-react";

import DashboardLayout from "@/components/dashboard/shared/DashboardLayout";
import { authClient } from "@/lib/auth-client";

type RequestStatus =
  | "REQUESTED"
  | "APPROVED"
  | "SCHEDULED"
  | "COLLECTED"
  | "AWAITING_PAYMENT"
  | "COMPLETED"
  | "REJECTED"
  | "CANCELLED";

type PaymentStatus = "UNPAID" | "PENDING" | "PAID" | "FAILED" | "REFUNDED";

interface CollectionRequest {
  _id: string;
  requestNumber: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  pickupAddress: string;
  city: string;
  serviceAreaName: string;
  preferredDate: string;
  preferredTimeSlot: string;
  categories: {
    categoryName: string;
    estimatedWeight: number;
    pricePerKg: number;
  }[];
  estimatedFee: number;
  status: RequestStatus;
  paymentStatus: PaymentStatus;
  assignedOperatorId?: string;
  createdAt: string;
}

interface Operator {
  id: string;
  name: string;
  email: string;
  phoneNumber?: string;
}

const API_URL = process.env.NEXT_PUBLIC_API_URL;

const requestStatuses: RequestStatus[] = [
  "REQUESTED",
  "APPROVED",
  "SCHEDULED",
  "COLLECTED",
  "AWAITING_PAYMENT",
  "COMPLETED",
  "REJECTED",
  "CANCELLED",
];

const paymentStatuses: PaymentStatus[] = [
  "UNPAID",
  "PENDING",
  "PAID",
  "FAILED",
  "REFUNDED",
];

const statusStyles: Record<RequestStatus, string> = {
  REQUESTED:
    "bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300",
  APPROVED: "bg-blue-100 text-blue-800 dark:bg-blue-900/40 dark:text-blue-300",
  SCHEDULED:
    "bg-indigo-100 text-indigo-800 dark:bg-indigo-900/40 dark:text-indigo-300",
  COLLECTED:
    "bg-purple-100 text-purple-800 dark:bg-purple-900/40 dark:text-purple-300",
  AWAITING_PAYMENT:
    "bg-orange-100 text-orange-800 dark:bg-orange-900/40 dark:text-orange-300",
  COMPLETED:
    "bg-green-100 text-green-800 dark:bg-green-900/40 dark:text-green-300",
  REJECTED: "bg-red-100 text-red-800 dark:bg-red-900/40 dark:text-red-300",
  CANCELLED: "bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300",
};

interface Filters {
  search: string;
  status: string;
  paymentStatus: string;
}

export default function AdminRequestsPage() {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();

  const user = session?.user as
    | (NonNullable<typeof session>["user"] & { role?: string })
    | undefined;

  const [requests, setRequests] = useState<CollectionRequest[]>([]);
  const [operators, setOperators] = useState<Operator[]>([]);

  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [paymentStatus, setPaymentStatus] = useState("");

  const [appliedFilters, setAppliedFilters] = useState<Filters>({
    search: "",
    status: "",
    paymentStatus: "",
  });

  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  const [activeRequestId, setActiveRequestId] = useState("");
  const [selectedOperatorId, setSelectedOperatorId] = useState("");
  const [rejectionReason, setRejectionReason] = useState("");
  const [actionLoading, setActionLoading] = useState(false);

  const fetchData = useCallback(
    async (signal: AbortSignal) => {
      try {
        setError("");

        const { data: tokenData, error: tokenError } = await authClient.token();

        if (tokenError || !tokenData?.token) {
          throw new Error("Unable to retrieve authentication token.");
        }

        const params = new URLSearchParams();

        if (appliedFilters.search.trim()) {
          params.set("search", appliedFilters.search.trim());
        }

        if (appliedFilters.status) {
          params.set("status", appliedFilters.status);
        }

        if (appliedFilters.paymentStatus) {
          params.set("paymentStatus", appliedFilters.paymentStatus);
        }

        const [requestsResponse, operatorsResponse] = await Promise.all([
          fetch(`${API_URL}/api/collection-requests?${params.toString()}`, {
            headers: {
              Authorization: `Bearer ${tokenData.token}`,
            },
            credentials: "include",
            cache: "no-store",
            signal,
          }),
          fetch(`${API_URL}/api/collection-requests/admin/operators`, {
            headers: {
              Authorization: `Bearer ${tokenData.token}`,
            },
            credentials: "include",
            cache: "no-store",
            signal,
          }),
        ]);

        const requestsResult = await requestsResponse.json();
        const operatorsResult = await operatorsResponse.json();

        if (!requestsResponse.ok) {
          throw new Error(
            requestsResult.message || "Failed to load collection requests.",
          );
        }

        if (!operatorsResponse.ok) {
          throw new Error(
            operatorsResult.message || "Failed to load Operators.",
          );
        }

        if (signal.aborted) return;

        setRequests(requestsResult.data ?? []);
        setOperators(operatorsResult.data ?? []);
      } catch (err) {
        if (err instanceof Error && err.name === "AbortError") return;

        setError(
          err instanceof Error
            ? err.message
            : "Something went wrong while loading requests.",
        );
      } finally {
        if (!signal.aborted) {
          setIsLoading(false);
        }
      }
    },
    [appliedFilters],
  );

  useEffect(() => {
    if (isPending) return;

    if (!session) {
      router.replace("/login");
      return;
    }

    // Only Admin can access this page
    if (user?.role !== "ADMIN") {
      router.replace(
        user?.role === "OPERATOR"
          ? "/operator/dashboard"
          : user?.role === "CUSTOMER"
            ? "/dashboard"
            : "/login",
      );
      return;
    }

    const controller = new AbortController();

    const timeoutId = setTimeout(() => {
      if (!controller.signal.aborted) {
        void fetchData(controller.signal);
      }
    }, 0);

    return () => {
      clearTimeout(timeoutId);
      controller.abort();
    };
  }, [isPending, session, user?.role, router, fetchData, reloadKey]);

  const handleSearch = () => {
    setIsLoading(true);
    setAppliedFilters({ search, status, paymentStatus });
  };

  const handleRefresh = () => {
    setIsLoading(true);
    setSuccess("");
    setReloadKey((previous) => previous + 1);
  };

  const handleManage = (request: CollectionRequest) => {
    setActiveRequestId(activeRequestId === request._id ? "" : request._id);
    setSelectedOperatorId(request.assignedOperatorId ?? "");
    setRejectionReason("");
    setSuccess("");
  };

  const handleAction = async (
    requestId: string,
    action: "approve" | "reject" | "reassign",
  ) => {
    try {
      setActionLoading(true);
      setError("");
      setSuccess("");

      const { data: tokenData, error: tokenError } = await authClient.token();

      if (tokenError || !tokenData?.token) {
        throw new Error("Authentication token is unavailable.");
      }

      let body: Record<string, string> = {};

      if (action === "approve" || action === "reassign") {
        if (!selectedOperatorId) {
          throw new Error("Please select an Operator.");
        }

        body = { operatorId: selectedOperatorId };
      }

      if (action === "reject") {
        if (!rejectionReason.trim()) {
          throw new Error("Please provide a rejection reason.");
        }

        body = { reason: rejectionReason.trim() };
      }

      const response = await fetch(
        `${API_URL}/api/collection-requests/${requestId}/${action}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${tokenData.token}`,
          },
          credentials: "include",
          body: JSON.stringify(body),
        },
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Action failed.");
      }

      setSuccess(result.message || "Request updated successfully.");
      setActiveRequestId("");
      setSelectedOperatorId("");
      setRejectionReason("");
      setIsLoading(true);
      setReloadKey((previous) => previous + 1);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setActionLoading(false);
    }
  };

  if (isPending || !session || user?.role !== "ADMIN") {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-green-600" />
      </div>
    );
  }

  return (
    <DashboardLayout
      role="ADMIN"
      title="Collection Requests"
      description="Review, approve, reject, and assign collection requests."
    >
      <div className="space-y-6">
        {/* Page heading */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-bold text-gray-900 dark:text-white">
              All Collection Requests
            </h2>
            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
              Manage customer collection requests and Operator assignments.
            </p>
          </div>

          <button
            type="button"
            onClick={handleRefresh}
            disabled={isLoading}
            className="inline-flex items-center gap-2 rounded-lg border border-gray-200 px-4 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-100 disabled:opacity-50 dark:border-gray-700 dark:text-gray-200 dark:hover:bg-gray-800"
          >
            <RefreshCw size={16} className={isLoading ? "animate-spin" : ""} />
            Refresh
          </button>
        </div>

        {/* Feedback */}
        {error && (
          <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/30 dark:text-red-300">
            {error}
            <button
              type="button"
              onClick={handleRefresh}
              className="ml-3 font-semibold underline"
            >
              Try again
            </button>
          </div>
        )}

        {success && (
          <div className="rounded-lg border border-green-200 bg-green-50 p-4 text-sm text-green-700 dark:border-green-900 dark:bg-green-950/30 dark:text-green-300">
            {success}
          </div>
        )}

        {/* Filters */}
        <div className="rounded-xl border border-gray-200 bg-white p-4 dark:border-gray-800 dark:bg-gray-900">
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-4">
            <div className="relative">
              <Search
                size={18}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
              />
              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === "Enter") handleSearch();
                }}
                placeholder="Search request or customer..."
                className="w-full rounded-lg border border-gray-200 bg-white py-2.5 pl-10 pr-3 text-sm outline-none focus:border-green-500 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
              />
            </div>

            <select
              value={status}
              onChange={(event) => setStatus(event.target.value)}
              className="rounded-lg border border-gray-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-green-500 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
            >
              <option value="">All request statuses</option>
              {requestStatuses.map((item) => (
                <option key={item} value={item}>
                  {item.replaceAll("_", " ")}
                </option>
              ))}
            </select>

            <select
              value={paymentStatus}
              onChange={(event) => setPaymentStatus(event.target.value)}
              className="rounded-lg border border-gray-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-green-500 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
            >
              <option value="">All payment statuses</option>
              {paymentStatuses.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={handleSearch}
              className="rounded-lg bg-green-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-green-700"
            >
              Apply Filters
            </button>
          </div>
        </div>

        {/* Request list */}
        <div className="overflow-hidden rounded-xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-gray-900">
          <div className="flex items-center justify-between border-b border-gray-200 p-4 dark:border-gray-800">
            <div className="flex items-center gap-2">
              <ClipboardList className="text-green-600" size={20} />
              <h3 className="font-semibold text-gray-900 dark:text-white">
                Requests
              </h3>
            </div>
            <span className="text-sm text-gray-500 dark:text-gray-400">
              {requests.length} found
            </span>
          </div>

          {isLoading ? (
            <div className="flex min-h-60 items-center justify-center">
              <Loader2 className="h-8 w-8 animate-spin text-green-600" />
            </div>
          ) : requests.length === 0 ? (
            <div className="flex min-h-60 flex-col items-center justify-center px-4 text-center">
              <ClipboardList size={40} className="mb-3 text-gray-400" />
              <h3 className="font-semibold text-gray-800 dark:text-white">
                No collection requests found
              </h3>
              <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                Requests will appear here when customers submit them.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-gray-100 dark:divide-gray-800">
              {requests.map((request) => (
                <div key={request._id} className="p-4 sm:p-5">
                  <div className="flex flex-col justify-between gap-4 xl:flex-row">
                    <div className="min-w-0 flex-1 space-y-3">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-bold text-gray-900 dark:text-white">
                          {request.requestNumber}
                        </span>
                        <span
                          className={`rounded-full px-2.5 py-1 text-xs font-semibold ${statusStyles[request.status]}`}
                        >
                          {request.status.replaceAll("_", " ")}
                        </span>
                        <span className="rounded-full bg-gray-100 px-2.5 py-1 text-xs font-medium text-gray-700 dark:bg-gray-800 dark:text-gray-300">
                          Payment: {request.paymentStatus}
                        </span>
                      </div>

                      <div className="grid grid-cols-1 gap-3 text-sm sm:grid-cols-2 xl:grid-cols-3">
                        <div>
                          <p className="text-gray-500 dark:text-gray-400">
                            Customer
                          </p>
                          <p className="mt-1 font-medium text-gray-900 dark:text-white">
                            {request.customerName}
                          </p>
                          <p className="text-xs text-gray-500">
                            {request.customerEmail}
                          </p>
                        </div>

                        <div>
                          <p className="text-gray-500 dark:text-gray-400">
                            Pickup location
                          </p>
                          <p className="mt-1 font-medium text-gray-900 dark:text-white">
                            {request.pickupAddress}
                          </p>
                          <p className="text-xs text-gray-500">
                            {request.city} · {request.serviceAreaName}
                          </p>
                        </div>

                        <div>
                          <p className="text-gray-500 dark:text-gray-400">
                            Preferred pickup
                          </p>
                          <p className="mt-1 font-medium text-gray-900 dark:text-white">
                            {new Date(
                              request.preferredDate,
                            ).toLocaleDateString()}
                          </p>
                          <p className="text-xs text-gray-500">
                            {request.preferredTimeSlot}
                          </p>
                        </div>
                      </div>

                      <div>
                        <p className="text-xs font-medium text-gray-500 dark:text-gray-400">
                          Waste categories
                        </p>
                        <div className="mt-1 flex flex-wrap gap-2">
                          {request.categories.map((category, index) => (
                            <span
                              key={`${category.categoryName}-${index}`}
                              className="rounded-md bg-gray-100 px-2.5 py-1 text-xs text-gray-700 dark:bg-gray-800 dark:text-gray-300"
                            >
                              {category.categoryName} ·{" "}
                              {category.estimatedWeight} kg
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>

                    <div className="flex shrink-0 flex-row items-center justify-between gap-4 border-t border-gray-100 pt-3 xl:flex-col xl:items-end xl:border-0 xl:pt-0">
                      <div className="text-left xl:text-right">
                        <p className="text-xs text-gray-500 dark:text-gray-400">
                          Estimated fee
                        </p>
                        <p className="text-lg font-bold text-gray-900 dark:text-white">
                          ৳{request.estimatedFee.toLocaleString()}
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleManage(request)}
                        className="rounded-lg border border-green-600 px-4 py-2 text-sm font-semibold text-green-700 transition hover:bg-green-50 dark:text-green-400 dark:hover:bg-green-950/30"
                      >
                        {activeRequestId === request._id ? "Close" : "Manage"}
                      </button>
                    </div>
                  </div>

                  {/* Request management */}
                  {activeRequestId === request._id && (
                    <div className="mt-5 rounded-lg border border-gray-200 bg-gray-50 p-4 dark:border-gray-700 dark:bg-gray-800/60">
                      <h4 className="mb-3 font-semibold text-gray-900 dark:text-white">
                        Manage Request
                      </h4>

                      {(request.status === "REQUESTED" ||
                        request.status === "APPROVED" ||
                        request.status === "SCHEDULED") && (
                        <div className="mb-4 space-y-2">
                          <label className="flex items-center gap-2 text-sm font-medium text-gray-700 dark:text-gray-300">
                            <UserRound size={16} />
                            Assign Operator
                          </label>

                          <select
                            value={selectedOperatorId}
                            onChange={(event) =>
                              setSelectedOperatorId(event.target.value)
                            }
                            className="w-full max-w-md rounded-lg border border-gray-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-green-500 dark:border-gray-700 dark:bg-gray-900 dark:text-white"
                          >
                            <option value="">Select an Operator</option>
                            {operators.map((operator) => (
                              <option key={operator.id} value={operator.id}>
                                {operator.name} ({operator.email})
                              </option>
                            ))}
                          </select>

                          {operators.length === 0 && (
                            <p className="text-sm text-amber-600 dark:text-amber-400">
                              No active Operators found. Create an Operator
                              account first.
                            </p>
                          )}
                        </div>
                      )}

                      <div className="flex flex-wrap gap-2">
                        {request.status === "REQUESTED" && (
                          <button
                            type="button"
                            disabled={actionLoading || !selectedOperatorId}
                            onClick={() => handleAction(request._id, "approve")}
                            className="inline-flex items-center gap-2 rounded-lg bg-green-600 px-4 py-2 text-sm font-semibold text-white hover:bg-green-700 disabled:opacity-50"
                          >
                            <CheckCircle size={16} />
                            Approve & Assign
                          </button>
                        )}

                        {(request.status === "APPROVED" ||
                          request.status === "SCHEDULED") && (
                          <button
                            type="button"
                            disabled={actionLoading || !selectedOperatorId}
                            onClick={() =>
                              handleAction(request._id, "reassign")
                            }
                            className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
                          >
                            <UserRound size={16} />
                            Reassign Operator
                          </button>
                        )}

                        {request.status !== "COLLECTED" &&
                          request.status !== "AWAITING_PAYMENT" &&
                          request.status !== "COMPLETED" &&
                          request.status !== "REJECTED" &&
                          request.status !== "CANCELLED" && (
                            <div className="flex w-full flex-col gap-2 sm:max-w-md">
                              <input
                                value={rejectionReason}
                                onChange={(event) =>
                                  setRejectionReason(event.target.value)
                                }
                                placeholder="Reason for rejection"
                                maxLength={500}
                                className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-red-500 dark:border-gray-700 dark:bg-gray-900 dark:text-white"
                              />

                              <button
                                type="button"
                                disabled={
                                  actionLoading || !rejectionReason.trim()
                                }
                                onClick={() =>
                                  handleAction(request._id, "reject")
                                }
                                className="inline-flex w-fit items-center gap-2 rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-50"
                              >
                                <XCircle size={16} />
                                Reject Request
                              </button>
                            </div>
                          )}
                      </div>

                      {actionLoading && (
                        <p className="mt-3 flex items-center gap-2 text-sm text-gray-500">
                          <Loader2 size={15} className="animate-spin" />
                          Processing request...
                        </p>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}

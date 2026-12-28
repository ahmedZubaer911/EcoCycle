"use client";

import { useCallback, useEffect, useState } from "react";
import {
  ArrowLeft,
  UserRound,
  Mail,
  Phone,
  MapPin,
  ClipboardList,
  CheckCircle2,
  Clock,
  Recycle,
  Weight,
  Loader2,
  RefreshCw,
  CalendarDays,
} from "lucide-react";

import DashboardLayout from "@/components/dashboard/shared/DashboardLayout";
import { authClient } from "@/lib/auth-client";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

interface Operator {
  id: string;
  name: string;
  email: string;
  phoneNumber: string;
  isActive: boolean;
  serviceAreaIds: string[];
  createdAt?: string;
}

interface ServiceArea {
  id: string;
  name: string;
  city: string;
  district: string;
  isActive: boolean;
}

interface OperatorStatistics {
  totalAssignedRequests: number;
  completedRequests: number;
  pendingRequests: number;
  totalWasteCollected: number;
  totalRecycledWaste: number;
}

interface RecentRequest {
  _id: string;
  requestNumber?: string;
  customerName?: string;
  status: string;
  paymentStatus?: string;
  preferredDate?: string;
  scheduledDate?: string;
  collectionDate?: string;
  pickupAddress?: string;
  city?: string;
  createdAt?: string;
}

interface OperatorDetails {
  operator: Operator;
  serviceAreas: ServiceArea[];
  statistics: OperatorStatistics;
  recentRequests: RecentRequest[];
}

interface AdminOperatorDetailsProps {
  operatorId: string;
}

const API_URL = process.env.NEXT_PUBLIC_API_URL;

const formatDate = (value?: string) => {
  if (!value) return "Not available";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "Not available";

  return date.toLocaleDateString("en-BD", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

const formatNumber = (value: number) =>
  Number(value ?? 0).toLocaleString("en-BD", {
    maximumFractionDigits: 2,
  });

const getStatusStyle = (status: string) => {
  switch (status) {
    case "COMPLETED":
      return "bg-green-100 text-green-700 dark:bg-green-950/40 dark:text-green-300";
    case "REJECTED":
    case "CANCELLED":
      return "bg-red-100 text-red-700 dark:bg-red-950/40 dark:text-red-300";
    case "SCHEDULED":
    case "APPROVED":
      return "bg-blue-100 text-blue-700 dark:bg-blue-950/40 dark:text-blue-300";
    default:
      return "bg-amber-100 text-amber-700 dark:bg-amber-950/40 dark:text-amber-300";
  }
};

export default function AdminOperatorDetails({
  operatorId,
}: AdminOperatorDetailsProps) {
  const router = useRouter();

  const { data: session, isPending } = authClient.useSession();

  const user = session?.user as { id: string; role?: string } | undefined;

  const [details, setDetails] = useState<OperatorDetails | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [editForm, setEditForm] = useState({
    name: "",
    phoneNumber: "",
  });
  const [editError, setEditError] = useState("");

  const fetchDetails = useCallback(
    async (signal: AbortSignal) => {
      try {
        setIsLoading(true);
        setError("");

        const { data: tokenData, error: tokenError } = await authClient.token();

        if (tokenError || !tokenData?.token) {
          throw new Error("Unable to retrieve authentication token.");
        }

        const response = await fetch(
          `${API_URL}/api/users/operators/${operatorId}`,
          {
            headers: {
              Authorization: `Bearer ${tokenData.token}`,
            },
            credentials: "include",
            cache: "no-store",
            signal,
          },
        );

        const result = await response.json();

        if (!response.ok) {
          throw new Error(result.message || "Failed to load Operator details.");
        }

        if (signal.aborted) return;

        setDetails(result.data);
      } catch (err) {
        if (err instanceof Error && err.name === "AbortError") return;

        setError(
          err instanceof Error
            ? err.message
            : "Something went wrong while loading Operator details.",
        );
      } finally {
        if (!signal.aborted) {
          setIsLoading(false);
        }
      }
    },
    [operatorId],
  );

  const handleUpdateOperator = async (
    event: React.FormEvent<HTMLFormElement>,
  ) => {
    event.preventDefault();

    try {
      setIsSaving(true);
      setEditError("");

      const { data: tokenData, error: tokenError } = await authClient.token();

      if (tokenError || !tokenData?.token) {
        throw new Error("Unable to retrieve authentication token.");
      }

      const response = await fetch(
        `${API_URL}/api/users/operators/${operatorId}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${tokenData.token}`,
          },
          credentials: "include",
          body: JSON.stringify(editForm),
        },
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to update Operator.");
      }

      setIsEditing(false);
      toast.success("Operator updated successfully!");
      setReloadKey((previous) => previous + 1);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Something went wrong.";

      setEditError(message);
      toast.error(message);
    } finally {
      setIsSaving(false);
    }
  };

  useEffect(() => {
    if (isPending) return;

    if (!session) {
      router.replace("/login");
      return;
    }

    if (user?.role !== "ADMIN") {
      if (user?.role === "OPERATOR") {
        router.replace("/operator/dashboard");
      } else if (user?.role === "CUSTOMER") {
        router.replace("/dashboard");
      }
      return;
    }

    const controller = new AbortController();

    Promise.resolve().then(() => {
      if (!controller.signal.aborted) {
        void fetchDetails(controller.signal);
      }
    });

    return () => controller.abort();
  }, [isPending, session, user?.role, router, fetchDetails, reloadKey]);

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
      title="Operator Details"
      description="View Operator information, service areas, and collection performance."
    >
      <div className="space-y-6">
        <button
          type="button"
          onClick={() => router.push("/admin/operators")}
          className="inline-flex items-center gap-2 text-sm font-medium text-gray-600 transition hover:text-green-600 dark:text-gray-300"
        >
          <ArrowLeft size={18} />
          Back to Operators
        </button>

        {error && (
          <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/30 dark:text-red-300">
            {error}
            <button
              type="button"
              onClick={() => setReloadKey((previous) => previous + 1)}
              className="ml-3 font-semibold underline"
            >
              Try again
            </button>
          </div>
        )}

        {isLoading ? (
          <div className="flex min-h-80 items-center justify-center">
            <Loader2 className="h-8 w-8 animate-spin text-green-600" />
          </div>
        ) : details ? (
          <>
            {/* Operator profile */}
            <section className="rounded-xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-gray-900">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="flex items-center gap-4">
                  <div className="flex h-16 w-16 items-center justify-center rounded-full bg-green-100 text-green-700 dark:bg-green-950/50 dark:text-green-300">
                    <UserRound size={32} />
                  </div>

                  <div>
                    <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                      {details.operator.name}
                    </h2>
                    <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                      Waste Collection Operator
                    </p>
                    <span
                      className={`mt-2 inline-flex rounded-full px-3 py-1 text-xs font-semibold ${
                        details.operator.isActive
                          ? "bg-green-100 text-green-700 dark:bg-green-950/40 dark:text-green-300"
                          : "bg-red-100 text-red-700 dark:bg-red-950/40 dark:text-red-300"
                      }`}
                    >
                      {details.operator.isActive ? "Active" : "Inactive"}
                    </span>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setEditForm({
                        name: details.operator.name,
                        phoneNumber: details.operator.phoneNumber || "",
                      });
                      setEditError("");
                      setIsEditing(true);
                    }}
                    className="rounded-lg bg-green-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-green-700"
                  >
                    Edit Operator
                  </button>

                  <button
                    type="button"
                    onClick={() => setReloadKey((previous) => previous + 1)}
                    className="inline-flex items-center gap-2 rounded-lg border border-gray-200 px-3 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-50 dark:border-gray-700 dark:text-gray-200 dark:hover:bg-gray-800"
                  >
                    <RefreshCw size={16} />
                    Refresh
                  </button>
                </div>
              </div>

              <div className="mt-6 grid gap-4 border-t border-gray-100 pt-5 dark:border-gray-800 sm:grid-cols-2">
                <div className="flex items-center gap-3">
                  <Mail size={18} className="text-gray-400" />
                  <div>
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      Email Address
                    </p>
                    <p className="text-sm font-medium text-gray-900 dark:text-white">
                      {details.operator.email}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <Phone size={18} className="text-gray-400" />
                  <div>
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      Phone Number
                    </p>
                    <p className="text-sm font-medium text-gray-900 dark:text-white">
                      {details.operator.phoneNumber || "Not provided"}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <CalendarDays size={18} className="text-gray-400" />
                  <div>
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      Account Created
                    </p>
                    <p className="text-sm font-medium text-gray-900 dark:text-white">
                      {formatDate(details.operator.createdAt)}
                    </p>
                  </div>
                </div>
              </div>
            </section>
            {isEditing && (
              <form
                onSubmit={handleUpdateOperator}
                className="mt-6 space-y-4 border-t border-gray-100 pt-5 dark:border-gray-800"
              >
                <h3 className="text-lg font-bold text-gray-900 dark:text-white">
                  Edit Operator Information
                </h3>

                {editError && (
                  <p className="rounded-lg bg-red-50 p-3 text-sm text-red-600 dark:bg-red-950/30 dark:text-red-300">
                    {editError}
                  </p>
                )}

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
                      Full Name
                    </label>
                    <input
                      required
                      minLength={2}
                      maxLength={100}
                      value={editForm.name}
                      onChange={(event) =>
                        setEditForm((previous) => ({
                          ...previous,
                          name: event.target.value,
                        }))
                      }
                      className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 outline-none focus:border-green-500 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
                    />
                  </div>

                  <div>
                    <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
                      Phone Number
                    </label>
                    <input
                      required
                      minLength={7}
                      maxLength={20}
                      value={editForm.phoneNumber}
                      onChange={(event) =>
                        setEditForm((previous) => ({
                          ...previous,
                          phoneNumber: event.target.value,
                        }))
                      }
                      className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 outline-none focus:border-green-500 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
                    />
                  </div>
                </div>

                <div className="flex gap-3">
                  <button
                    type="submit"
                    disabled={isSaving}
                    className="rounded-lg bg-green-600 px-5 py-2 text-sm font-semibold text-white transition hover:bg-green-700 disabled:opacity-60"
                  >
                    {isSaving ? "Saving..." : "Save Changes"}
                  </button>

                  <button
                    type="button"
                    disabled={isSaving}
                    onClick={() => {
                      setIsEditing(false);
                      setEditError("");
                    }}
                    className="rounded-lg border border-gray-300 px-5 py-2 text-sm font-semibold text-gray-700 dark:border-gray-700 dark:text-gray-200"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            )}

            {/* Statistics */}
            <section>
              <h3 className="mb-4 text-lg font-bold text-gray-900 dark:text-white">
                Collection Statistics
              </h3>

              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                {[
                  {
                    label: "Total Assigned Requests",
                    value: details.statistics.totalAssignedRequests,
                    icon: ClipboardList,
                    color: "text-blue-600 bg-blue-100 dark:bg-blue-950/40",
                  },
                  {
                    label: "Completed Requests",
                    value: details.statistics.completedRequests,
                    icon: CheckCircle2,
                    color: "text-green-600 bg-green-100 dark:bg-green-950/40",
                  },
                  {
                    label: "Pending Requests",
                    value: details.statistics.pendingRequests,
                    icon: Clock,
                    color: "text-amber-600 bg-amber-100 dark:bg-amber-950/40",
                  },
                  {
                    label: "Waste Collected",
                    value: `${formatNumber(details.statistics.totalWasteCollected)} kg`,
                    icon: Weight,
                    color:
                      "text-purple-600 bg-purple-100 dark:bg-purple-950/40",
                  },
                  {
                    label: "Recycled Waste",
                    value: `${formatNumber(details.statistics.totalRecycledWaste)} kg`,
                    icon: Recycle,
                    color:
                      "text-emerald-600 bg-emerald-100 dark:bg-emerald-950/40",
                  },
                ].map((stat) => {
                  const Icon = stat.icon;

                  return (
                    <div
                      key={stat.label}
                      className="rounded-xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-gray-900"
                    >
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm text-gray-500 dark:text-gray-400">
                            {stat.label}
                          </p>
                          <p className="mt-2 text-2xl font-bold text-gray-900 dark:text-white">
                            {stat.value}
                          </p>
                        </div>

                        <div
                          className={`flex h-11 w-11 items-center justify-center rounded-xl ${stat.color}`}
                        >
                          <Icon size={22} />
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* Service areas */}
            <section className="rounded-xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-gray-900">
              <div className="mb-4 flex items-center gap-2">
                <MapPin className="text-green-600" size={20} />
                <h3 className="text-lg font-bold text-gray-900 dark:text-white">
                  Assigned Service Areas
                </h3>
              </div>

              {details.serviceAreas.length === 0 ? (
                <p className="rounded-lg bg-gray-50 p-4 text-sm text-gray-500 dark:bg-gray-800 dark:text-gray-400">
                  No service areas assigned to this Operator yet.
                </p>
              ) : (
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {details.serviceAreas.map((area) => (
                    <div
                      key={area.id}
                      className="rounded-lg border border-gray-200 p-4 dark:border-gray-700"
                    >
                      <p className="font-semibold text-gray-900 dark:text-white">
                        {area.name}
                      </p>
                      <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                        {area.city}, {area.district}
                      </p>
                      <span
                        className={`mt-3 inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${
                          area.isActive
                            ? "bg-green-100 text-green-700 dark:bg-green-950/40 dark:text-green-300"
                            : "bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400"
                        }`}
                      >
                        {area.isActive ? "Active area" : "Inactive area"}
                      </span>
                    </div>
                  ))}
                </div>
              )}

              <button
                type="button"
                onClick={() => router.push("/admin/operators")}
                className="mt-4 text-sm font-semibold text-green-600 hover:text-green-700"
              >
                Manage service areas from Operator Management
              </button>
            </section>

            {/* Recent requests */}
            <section className="overflow-hidden rounded-xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-gray-900">
              <div className="border-b border-gray-200 p-5 dark:border-gray-800">
                <h3 className="text-lg font-bold text-gray-900 dark:text-white">
                  Recent Assigned Requests
                </h3>
                <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                  The five most recent requests assigned to this Operator.
                </p>
              </div>

              {details.recentRequests.length === 0 ? (
                <div className="p-8 text-center">
                  <ClipboardList
                    size={36}
                    className="mx-auto mb-3 text-gray-400"
                  />
                  <p className="font-medium text-gray-800 dark:text-white">
                    No collection history yet
                  </p>
                  <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                    Assigned requests will appear here.
                  </p>
                </div>
              ) : (
                <div className="divide-y divide-gray-100 dark:divide-gray-800">
                  {details.recentRequests.map((request) => (
                    <div
                      key={request._id}
                      className="flex flex-wrap items-center justify-between gap-3 p-5"
                    >
                      <div>
                        <p className="font-semibold text-gray-900 dark:text-white">
                          {request.requestNumber || "Collection Request"}
                        </p>
                        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                          {request.customerName || "Customer"} ·{" "}
                          {request.city || "Location unavailable"}
                        </p>
                        <p className="mt-1 text-xs text-gray-400">
                          {formatDate(
                            request.collectionDate ||
                              request.scheduledDate ||
                              request.preferredDate ||
                              request.createdAt,
                          )}
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-medium ${getStatusStyle(request.status)}`}
                        >
                          {request.status.replaceAll("_", " ")}
                        </span>

                        {request.paymentStatus && (
                          <span className="rounded-full bg-gray-100 px-3 py-1 text-xs font-medium text-gray-600 dark:bg-gray-800 dark:text-gray-300">
                            {request.paymentStatus}
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </>
        ) : (
          <div className="rounded-xl border border-gray-200 bg-white p-10 text-center dark:border-gray-800 dark:bg-gray-900">
            <UserRound size={40} className="mx-auto mb-3 text-gray-400" />
            <h3 className="font-semibold text-gray-900 dark:text-white">
              Operator details unavailable
            </h3>
            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
              The Operator may not exist or their details could not be loaded.
            </p>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}

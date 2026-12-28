"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Search, RefreshCw, Users, UserPlus, Loader2 } from "lucide-react";

import DashboardLayout from "@/components/dashboard/shared/DashboardLayout";
import { authClient } from "@/lib/auth-client";

interface Operator {
  id: string;
  name: string;
  email: string;
  phoneNumber: string;
  address: string;
  isActive: boolean;
  serviceAreaIds: string[];
  createdAt: string;
}

type OperatorStatus = "ALL" | "ACTIVE" | "INACTIVE";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

export default function AdminOperatorsPage() {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();

  const user = session?.user as
    | {
        id: string;
        name: string;
        email: string;
        role?: string;
      }
    | undefined;

  const [operators, setOperators] = useState<Operator[]>([]);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<OperatorStatus>("ALL");

  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  const fetchOperators = useCallback(
    async (signal: AbortSignal) => {
      try {
        setError("");

        const { data: tokenData, error: tokenError } = await authClient.token();

        if (tokenError || !tokenData?.token) {
          throw new Error("Unable to retrieve authentication token.");
        }

        const params = new URLSearchParams();

        if (search.trim()) {
          params.set("search", search.trim());
        }

        if (status !== "ALL") {
          params.set("status", status);
        }

        const response = await fetch(
          `${API_URL}/api/users/operators?${params.toString()}`,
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
          throw new Error(result.message || "Failed to load Operators.");
        }

        if (signal.aborted) return;

        setOperators(result.data ?? []);
      } catch (err) {
        if (err instanceof Error && err.name === "AbortError") return;

        setError(
          err instanceof Error
            ? err.message
            : "Something went wrong while loading Operators.",
        );
      } finally {
        if (!signal.aborted) {
          setIsLoading(false);
        }
      }
    },
    [search, status],
  );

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
        void fetchOperators(controller.signal);
      }
    });

    return () => controller.abort();
  }, [isPending, session, user?.role, router, fetchOperators, reloadKey]);

  const handleRefresh = () => {
    setIsLoading(true);
    setSuccess("");
    setReloadKey((previous) => previous + 1);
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
      title="Operator Management"
      description="Create, manage, and assign service areas to Operators."
    >
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-bold text-gray-900 dark:text-white">
              All Operators
            </h2>
            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
              Manage Operator accounts and their service area assignments.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={handleRefresh}
              disabled={isLoading}
              className="inline-flex items-center gap-2 rounded-lg border border-gray-200 px-4 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-100 disabled:opacity-50 dark:border-gray-700 dark:text-gray-200 dark:hover:bg-gray-800"
            >
              <RefreshCw
                size={16}
                className={isLoading ? "animate-spin" : ""}
              />
              Refresh
            </button>

            <button
              type="button"
              className="inline-flex items-center gap-2 rounded-lg bg-green-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-green-700"
            >
              <UserPlus size={16} />
              Create Operator
            </button>
          </div>
        </div>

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

        {/* Search and filters */}
        <div className="rounded-xl border border-gray-200 bg-white p-4 dark:border-gray-800 dark:bg-gray-900">
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            <div className="relative">
              <Search
                size={18}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
              />
              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search by name or email..."
                className="w-full rounded-lg border border-gray-200 bg-white py-2.5 pl-10 pr-3 text-sm outline-none focus:border-green-500 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
              />
            </div>

            <select
              value={status}
              onChange={(event) =>
                setStatus(event.target.value as OperatorStatus)
              }
              className="rounded-lg border border-gray-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-green-500 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
            >
              <option value="ALL">All Operators</option>
              <option value="ACTIVE">Active Operators</option>
              <option value="INACTIVE">Inactive Operators</option>
            </select>
          </div>
        </div>

        {/* Operator list will be added in the next step */}
        <div className="overflow-hidden rounded-xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-gray-900">
          <div className="flex items-center justify-between border-b border-gray-200 p-4 dark:border-gray-800">
            <div className="flex items-center gap-2">
              <Users size={20} className="text-green-600" />
              <h3 className="font-semibold text-gray-900 dark:text-white">
                Operators
              </h3>
            </div>

            <span className="text-sm text-gray-500 dark:text-gray-400">
              {operators.length} found
            </span>
          </div>

          {isLoading ? (
            <div className="flex min-h-60 items-center justify-center">
              <Loader2 className="h-8 w-8 animate-spin text-green-600" />
            </div>
          ) : operators.length === 0 ? (
            <div className="flex min-h-60 flex-col items-center justify-center px-4 text-center">
              <Users size={40} className="mb-3 text-gray-400" />
              <h3 className="font-semibold text-gray-800 dark:text-white">
                No Operators found
              </h3>
              <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                Create an Operator account to get started.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-gray-100 dark:divide-gray-800">
              {operators.map((operator) => (
                <div key={operator.id} className="p-4">
                  <p className="font-semibold text-gray-900 dark:text-white">
                    {operator.name}
                  </p>
                  <p className="text-sm text-gray-500 dark:text-gray-400">
                    {operator.email}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}

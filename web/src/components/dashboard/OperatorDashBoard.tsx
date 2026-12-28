"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  ClipboardList,
  Recycle,
  CalendarCheck,
  PackageCheck,
  Truck,
} from "lucide-react";

import { authClient } from "@/lib/auth-client";
import DashboardLayout from "@/components/dashboard/shared/DashboardLayout";

type UserRole = "ADMIN" | "OPERATOR" | "CUSTOMER";

const dashboardRoutes: Record<UserRole, string> = {
  ADMIN: "/admin/dashboard",
  OPERATOR: "/operator/dashboard",
  CUSTOMER: "/dashboard",
};

export default function OperatorDashboard() {
  const router = useRouter();

  const { data: session, isPending } = authClient.useSession();

  const user = session?.user as
  | {
      name: string;
      email: string;
      role?: UserRole;
    }
  | undefined;

  // Protect the Operator Dashboard
  useEffect(() => {
    if (isPending) return;

    if (!session) {
      router.replace("/login");
      return;
    }

    if (user?.role && user.role !== "OPERATOR") {
      router.replace(dashboardRoutes[user.role] || "/");
    }
  }, [isPending, session, user?.role, router]);

  if (isPending || !session || user?.role !== "OPERATOR") {
    return (
      <div className="flex min-h-[60vh] items-center justify-center bg-gray-50 dark:bg-gray-900">
        <div className="text-center">
          <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-emerald-600 border-t-transparent" />
          <p className="mt-4 text-sm text-gray-500 dark:text-gray-400">
            Loading Operator Dashboard...
          </p>
        </div>
      </div>
    );
  }

  const summaryCards = [
    {
      title: "Total Assigned Requests",
      value: "—",
      icon: ClipboardList,
    },
    {
      title: "New Assigned Requests",
      value: "—",
      icon: PackageCheck,
    },
    {
      title: "Scheduled Pickups",
      value: "—",
      icon: CalendarCheck,
    },
    {
      title: "Collected Requests",
      value: "—",
      icon: Truck,
    },
    {
      title: "Completed Requests",
      value: "—",
      icon: Recycle,
    },
  ];

  return (
    <DashboardLayout
      role="OPERATOR"
      title="Overview"
      description="Manage your assigned collection requests and recycling activities."
    >
      {/* Welcome Section */}
      <section className="mb-8">
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
          Welcome, {user.name}!
        </h2>
        <p className="mt-2 text-gray-600 dark:text-gray-400">
          Here&apos;s an overview of your collection activities.
        </p>
      </section>

      {/* Summary Cards */}
      <section>
        <h2 className="mb-5 text-lg font-semibold text-gray-900 dark:text-white">
          Collection Overview
        </h2>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {summaryCards.map((card) => {
            const Icon = card.icon;

            return (
              <div
                key={card.title}
                className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm transition-colors duration-300 dark:border-gray-800 dark:bg-gray-950"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                      {card.title}
                    </p>
                    <p className="mt-3 text-3xl font-bold text-gray-900 dark:text-white">
                      {card.value}
                    </p>
                  </div>

                  <div className="rounded-xl bg-emerald-100 p-3 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-400">
                    <Icon size={24} />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Collection Statistics */}
      <section className="mt-8 grid grid-cols-1 gap-6 xl:grid-cols-2">
        <div className="rounded-2xl border border-gray-200 bg-white p-6 dark:border-gray-800 dark:bg-gray-950">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
            Collection Statistics
          </h2>
          <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
            Your collection activity statistics will appear here.
          </p>
          <div className="mt-6 flex min-h-48 items-center justify-center rounded-xl bg-gray-50 text-sm text-gray-400 dark:bg-gray-900">
            No collection data available yet.
          </div>
        </div>

        <div className="rounded-2xl border border-gray-200 bg-white p-6 dark:border-gray-800 dark:bg-gray-950">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
            Waste Category Distribution
          </h2>
          <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
            Your collected waste distribution will appear here.
          </p>
          <div className="mt-6 flex min-h-48 items-center justify-center rounded-xl bg-gray-50 text-sm text-gray-400 dark:bg-gray-900">
            No category data available yet.
          </div>
        </div>
      </section>

      {/* Total Waste Collected */}
      <section className="mt-6 rounded-2xl border border-gray-200 bg-white p-6 dark:border-gray-800 dark:bg-gray-950">
        <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
          Total Collected Waste
        </h2>
        <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
          Your total collected waste weight will appear here once collection
          records are available.
        </p>
        <p className="mt-5 text-3xl font-bold text-emerald-600 dark:text-emerald-400">
          — kg
        </p>
      </section>
    </DashboardLayout>
  );
}

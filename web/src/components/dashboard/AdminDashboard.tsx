"use client";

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
  ChartPie,
} from "lucide-react";

import DashboardLayout from "@/components/dashboard/shared/DashboardLayout";

const summaryCards = [
  {
    title: "Total Customers",
    value: "—",
    icon: Users,
    description: "Registered customers",
  },
  {
    title: "Total Operators",
    value: "—",
    icon: UserRoundCog,
    description: "Active operators",
  },
  {
    title: "Total Collection Requests",
    value: "—",
    icon: ClipboardList,
    description: "All collection requests",
  },
  {
    title: "Pending Requests",
    value: "—",
    icon: Clock,
    description: "Awaiting approval",
  },
  {
    title: "Scheduled Pickups",
    value: "—",
    icon: CalendarCheck,
    description: "Upcoming collections",
  },
  {
    title: "Completed Requests",
    value: "—",
    icon: CheckCircle2,
    description: "Successfully completed",
  },
  {
    title: "Total Waste Collected",
    value: "— kg",
    icon: Scale,
    description: "Collected waste weight",
  },
  {
    title: "Total Recycled Waste",
    value: "— kg",
    icon: Recycle,
    description: "Successfully recycled",
  },
  {
    title: "Total Revenue",
    value: "৳ —",
    icon: Wallet,
    description: "Total received payments",
  },
];

const chartSections = [
  {
    title: "Monthly Requests & Revenue",
    description: "Monthly collection requests and revenue trends.",
    icon: TrendingUp,
  },
  {
    title: "Waste Category Distribution",
    description: "Distribution of collected waste by category.",
    icon: ChartPie,
  },
  {
    title: "Recycled vs Non-Recycled Waste",
    description: "Comparison of recycled and non-recycled waste.",
    icon: Recycle,
  },
  {
    title: "Request Status Distribution",
    description: "Overview of collection request statuses.",
    icon: ClipboardList,
  },
];

export default function AdminDashboard() {
  return (
    <DashboardLayout
      role="ADMIN"
      title="Overview"
      description="Monitor EcoCycle operations, collection requests, and platform performance."
    >
      {/* Welcome Section */}
      <section className="mb-8">
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
          Welcome to Admin Dashboard!
        </h2>

        <p className="mt-2 text-gray-600 dark:text-gray-400">
          Here&apos;s an overview of your EcoCycle platform activities.
        </p>
      </section>

      {/* Summary Cards */}
      <section>
        <div className="mb-5">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
            Platform Overview
          </h2>

          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            Key statistics across the platform.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {summaryCards.map((card) => {
            const Icon = card.icon;

            return (
              <div
                key={card.title}
                className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm transition-colors duration-300 dark:border-gray-800 dark:bg-gray-950"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                      {card.title}
                    </p>

                    <p className="mt-3 text-3xl font-bold text-gray-900 dark:text-white">
                      {card.value}
                    </p>

                    <p className="mt-2 text-xs text-gray-500 dark:text-gray-500">
                      {card.description}
                    </p>
                  </div>

                  <div className="rounded-xl bg-emerald-100 p-3 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-400">
                    <Icon size={23} />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Analytics Charts */}
      <section className="mt-10">
        <div className="mb-5">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
            Platform Analytics
          </h2>

          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            Visual insights into collection and recycling activities.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
          {chartSections.map((section) => {
            const Icon = section.icon;

            return (
              <div
                key={section.title}
                className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm transition-colors duration-300 dark:border-gray-800 dark:bg-gray-950"
              >
                <div className="flex items-center gap-3">
                  <div className="rounded-lg bg-emerald-100 p-2.5 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-400">
                    <Icon size={21} />
                  </div>

                  <div>
                    <h3 className="font-semibold text-gray-900 dark:text-white">
                      {section.title}
                    </h3>

                    <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                      {section.description}
                    </p>
                  </div>
                </div>

                <div className="mt-6 flex min-h-56 items-center justify-center rounded-xl border border-dashed border-gray-300 bg-gray-50 dark:border-gray-700 dark:bg-gray-900">
                  <p className="px-4 text-center text-sm text-gray-400">
                    Analytics will appear here when platform records are
                    available.
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </DashboardLayout>
  );
}

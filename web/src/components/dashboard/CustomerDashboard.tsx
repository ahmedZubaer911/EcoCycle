"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  ClipboardList,
  Leaf,
  MapPin,
  PackagePlus,
  UserRound,
} from "lucide-react";

import { authClient } from "@/lib/auth-client";
import DashboardLayout from "@/components/dashboard/shared/DashboardLayout";

type UserRole = "ADMIN" | "OPERATOR" | "CUSTOMER";

const dashboardRoutes: Record<UserRole, string> = {
  ADMIN: "/admin/dashboard",
  OPERATOR: "/operator/dashboard",
  CUSTOMER: "/dashboard",
};

export default function CustomerDashboard() {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();

  const user = session?.user as
    | (typeof session.user & { role?: UserRole })
    | undefined;

  useEffect(() => {
    if (!isPending && !session) {
      router.replace("/login");
      return;
    }

    if (user?.role && user.role !== "CUSTOMER") {
      router.replace(dashboardRoutes[user.role]);
    }
  }, [isPending, session, user?.role, router]);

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
    {
      title: "My Profile",
      description: "View and update your personal information.",
      href: "/dashboard/profile",
      icon: UserRound,
    },
  ];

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
        <div className="flex items-center gap-3">
          <ClipboardList className="text-green-600" size={25} />
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
            Collection Overview
          </h2>
        </div>

        <div className="mt-5 rounded-2xl border border-dashed border-gray-300 bg-white p-8 text-center dark:border-gray-700 dark:bg-gray-900">
          <ClipboardList size={36} className="mx-auto text-gray-400" />

          <h3 className="mt-4 font-semibold text-gray-800 dark:text-gray-200">
            Your collection activity will appear here
          </h3>

          <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
            Your collection statistics and recent requests will appear here once
            the collection request module is connected.
          </p>
        </div>
      </section>

      {/* Quick Actions */}
      <section className="mt-10">
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
          Quick Actions
        </h2>

        <div className="mt-5 grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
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

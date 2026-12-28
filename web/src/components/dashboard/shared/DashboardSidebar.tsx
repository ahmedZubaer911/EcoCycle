"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  ClipboardList,
  Recycle,
  CreditCard,
  UserRound,
  Tags,
  Users,
  MapPin,
  PlusCircle,
  House,
} from "lucide-react";

type DashboardRole = "ADMIN" | "OPERATOR" | "CUSTOMER";

interface DashboardSidebarProps {
  role: DashboardRole;
  onNavigate?: () => void;
}

const navigation = {
  CUSTOMER: [
    {
      label: "Overview",
      href: "/dashboard",
      icon: LayoutDashboard,
    },
    {
      label: "Request Pickup",
      href: "/dashboard/request-pickup",
      icon: PlusCircle,
    },
    {
      label: "My Requests",
      href: "/dashboard/requests",
      icon: ClipboardList,
    },
    {
      label: "Payments",
      href: "/dashboard/payments",
      icon: CreditCard,
    },
    {
      label: "My Profile",
      href: "/dashboard/profile",
      icon: UserRound,
    },
  ],

  OPERATOR: [
    {
      label: "Overview",
      href: "/operator/dashboard",
      icon: LayoutDashboard,
    },
    {
      label: "Assigned Requests",
      href: "/operator/requests",
      icon: ClipboardList,
    },
    {
      label: "Recycling",
      href: "/operator/recycling",
      icon: Recycle,
    },
  ],

  ADMIN: [
    {
      label: "Overview",
      href: "/admin/dashboard",
      icon: LayoutDashboard,
    },
    {
      label: "Collection Requests",
      href: "/admin/requests",
      icon: ClipboardList,
    },
    {
      label: "Categories",
      href: "/admin/categories",
      icon: Tags,
    },
    {
      label: "Operators",
      href: "/admin/operators",
      icon: Users,
    },
    {
      label: "Service Areas",
      href: "/admin/areas",
      icon: MapPin,
    },
  ],
};

const roleLabels: Record<DashboardRole, string> = {
  CUSTOMER: "Customer Panel",
  OPERATOR: "Operator Panel",
  ADMIN: "Admin Panel",
};

export default function DashboardSidebar({
  role,
  onNavigate,
}: DashboardSidebarProps) {
  const pathname = usePathname();
  const links = navigation[role];

  return (
    <aside className="flex h-full w-full flex-col border-r border-gray-200 bg-white p-4 transition-colors duration-300 dark:border-gray-800 dark:bg-gray-950">
      <div className="mb-8 px-3 pt-3">
        <h2 className="text-lg font-bold text-gray-900 dark:text-white">
          EcoCycle
        </h2>

        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
          {roleLabels[role]}
        </p>
      </div>

      <nav className="flex-1 space-y-2">
        {links.map((item) => {
          const Icon = item.icon;

          const isActive =
            pathname === item.href ||
            (item.href !== "/dashboard" &&
              item.href !== "/operator/dashboard" &&
              item.href !== "/admin/dashboard" &&
              pathname.startsWith(`${item.href}/`));

          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onNavigate}
              className={`flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition-colors duration-200 ${
                isActive
                  ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-400"
                  : "text-gray-600 hover:bg-gray-100 hover:text-gray-900 dark:text-gray-400 dark:hover:bg-gray-900 dark:hover:text-white"
              }`}
            >
              <Icon size={19} />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="mt-auto border-t border-gray-200 pt-4 dark:border-gray-800">
        <Link
          href="/"
          onClick={onNavigate}
          className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium text-gray-600 transition-colors hover:bg-gray-100 hover:text-gray-900 dark:text-gray-400 dark:hover:bg-gray-900 dark:hover:text-white"
        >
          <House size={19} />
          <span>Back to Home</span>
        </Link>
      </div>
    </aside>
  );
}

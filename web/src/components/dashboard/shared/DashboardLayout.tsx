"use client";

import type { ReactNode } from "react";
import DashboardSidebar from "./DashboardSidebar";

type DashboardRole = "ADMIN" | "OPERATOR" | "CUSTOMER";

interface DashboardLayoutProps {
  role: DashboardRole;
  title: string;
  description?: string;
  children: ReactNode;
}

const roleLabels: Record<DashboardRole, string> = {
  ADMIN: "Admin",
  OPERATOR: "Operator",
  CUSTOMER: "Customer",
};

export default function DashboardLayout({
  role,
  title,
  description,
  children,
}: DashboardLayoutProps) {
  return (
    <div className="w-full bg-gray-50 text-gray-900 transition-colors duration-300 dark:bg-gray-900 dark:text-gray-100">
      <div className="flex w-full">
        {/* Desktop Sidebar - Large Screens Only */}
        <aside className="hidden w-64 shrink-0 border-r border-gray-200 bg-white dark:border-gray-800 dark:bg-gray-950 lg:block">
          <div className="sticky top-16 h-[calc(100vh-4rem)] overflow-y-auto">
            <DashboardSidebar role={role} />
          </div>
        </aside>

        {/* Main Dashboard Area */}
        <div className="min-w-0 flex-1">
          {/* Dashboard Header */}
          <header className="border-b border-gray-200 bg-white transition-colors duration-300 dark:border-gray-800 dark:bg-gray-950">
            <div className="flex min-h-16 items-center gap-4 px-4 py-3 sm:px-6 lg:px-8">
              <div className="min-w-0 flex-1">
                <p className="text-xs font-medium uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                  {roleLabels[role]} Dashboard
                </p>

                <h1 className="truncate text-lg font-bold text-gray-900 dark:text-white sm:text-xl">
                  {title}
                </h1>

                {description && (
                  <p className="mt-0.5 hidden text-sm text-gray-500 dark:text-gray-400 sm:block">
                    {description}
                  </p>
                )}
              </div>
            </div>
          </header>

          {/* Dashboard Page Content */}
          <main className="mx-auto w-full max-w-7xl p-4 sm:p-6 lg:p-8">
            {children}
          </main>
        </div>
      </div>
    </div>
  );
}

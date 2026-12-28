"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";

import CustomerDashboard from "./CustomerDashboard";
import AdminDashboard from "./AdminDashboard";
import OperatorDashboard from "./OperatorDashBoard";

type UserRole = "ADMIN" | "OPERATOR" | "CUSTOMER";

interface DashboardProps {
  expectedRole: UserRole;
}

const dashboardRoutes: Record<UserRole, string> = {
  ADMIN: "/admin/dashboard",
  OPERATOR: "/operator/dashboard",
  CUSTOMER: "/dashboard",
};

export default function Dashboard({ expectedRole }: DashboardProps) {
  const router = useRouter();

  const { data: session, isPending } = authClient.useSession();

  const user = session?.user as
    | {
        name: string;
        email: string;
        role?: UserRole;
      }
    | undefined;

  const userRole = user?.role;

  useEffect(() => {
    if (isPending) return;

    if (!session) {
      router.replace("/login");
      return;
    }

    if (userRole && userRole !== expectedRole) {
      router.replace(dashboardRoutes[userRole]);
    }
  }, [isPending, session, userRole, expectedRole, router]);

  if (isPending) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-emerald-600 border-t-transparent" />
      </div>
    );
  }

  if (!session) {
    return <p className="p-8 text-center">Redirecting to login...</p>;
  }

  if (!userRole) {
    return (
      <p className="p-8 text-center text-red-600">
        Your account role could not be verified. Please contact the
        administrator.
      </p>
    );
  }

  if (userRole !== expectedRole) {
    return (
      <p className="p-8 text-center text-gray-500">
        Redirecting to your dashboard...
      </p>
    );
  }

  switch (expectedRole) {
    case "CUSTOMER":
      return <CustomerDashboard />;

    case "OPERATOR":
      return <OperatorDashboard />;

    case "ADMIN":
      return <AdminDashboard />;

    default:
      return null;
  }
}

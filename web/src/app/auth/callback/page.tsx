"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import { toast } from "sonner";
import { Recycle } from "lucide-react";

const ROLE_REDIRECTS: Record<string, string> = {
  ADMIN: "/admin",
  OPERATOR: "/operator",
  CUSTOMER: "/customer",
};

export default function AuthCallbackPage() {
  const router = useRouter();

  useEffect(() => {
    let active = true;

    const handleCallback = async () => {
      try {
        const { data, error } = await authClient.getSession();

        if (!active) return;

        if (error || !data?.user) {
          toast.error("Unable to retrieve your account.");
          router.replace("/login");
          return;
        }

        const role = data.user.role?.toUpperCase();
        const redirectPath = role ? ROLE_REDIRECTS[role] : undefined;

        if (!redirectPath) {
          toast.error("Your account has an invalid role.");
          await authClient.signOut();
          router.replace("/login");
          return;
        }

        toast.success("Google sign-in successful!");
        router.replace(redirectPath);
      } catch {
        if (!active) return;

        toast.error("Authentication failed. Please try again.");
        router.replace("/login");
      }
    };

    void handleCallback();

    return () => {
      active = false;
    };
  }, [router]);

  return (
    <main className="flex flex-1 items-center justify-center bg-gray-50 px-4 dark:bg-gray-950">
      <div className="text-center">
        <div className="mx-auto mb-4 flex h-16 w-16 animate-pulse items-center justify-center rounded-2xl bg-green-100 text-green-700 dark:bg-green-950 dark:text-green-400">
          <Recycle size={34} />
        </div>

        <h1 className="text-xl font-bold text-gray-900 dark:text-white">
          Completing Sign In
        </h1>

        <p className="mt-2 text-gray-600 dark:text-gray-400">
          Please wait while we prepare your EcoCycle account.
        </p>
      </div>
    </main>
  );
}

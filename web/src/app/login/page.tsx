"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import { toast } from "sonner";
import { Eye, EyeOff, Recycle } from "lucide-react";
import GoogleSignInButton from "@/components/auth/GoogleSignInButton";

const ROLE_REDIRECTS: Record<string, string> = {
  ADMIN: "/admin",
  OPERATOR: "/operator",
  CUSTOMER: "/customer",
};

export default function LoginPage() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const inputClass =
    "w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-gray-900 outline-none transition placeholder:text-gray-400 focus:border-green-600 focus:ring-2 focus:ring-green-600/20 dark:border-gray-700 dark:bg-gray-900 dark:text-white dark:placeholder:text-gray-500";

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    setIsLoading(true);

    try {
      const { error: loginError } = await authClient.signIn.email({
        email: email.trim().toLowerCase(),
        password,
      });

      if (loginError) {
        toast.error(loginError.message || "Invalid email or password.");
        return;
      }

      const { data: sessionData, error: sessionError } =
        await authClient.getSession();

      if (sessionError || !sessionData?.user) {
        toast.error("Unable to retrieve your account information.");
        return;
      }

      const role = sessionData.user.role?.toUpperCase();
      const redirectPath = role ? ROLE_REDIRECTS[role] : undefined;

      if (!redirectPath) {
        toast.error("Your account has an invalid or unsupported role.");
        await authClient.signOut();
        return;
      }

      toast.success("Login successful! Welcome to EcoCycle.");
      router.replace(redirectPath);
    } catch {
      toast.error("Unable to connect to the server. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <main className="flex flex-1 items-center justify-center bg-gray-50 px-4 py-12 dark:bg-gray-950">
      <div className="w-full max-w-md">
        <div className="rounded-3xl border border-gray-200 bg-white p-6 shadow-xl shadow-gray-200/40 sm:p-9 dark:border-gray-800 dark:bg-gray-900 dark:shadow-black/20">
          <div className="mb-8 text-center">
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-green-100 text-green-700 dark:bg-green-950 dark:text-green-400">
              <Recycle size={34} />
            </div>

            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
              Welcome Back!
            </h1>

            <p className="mt-2 text-gray-600 dark:text-gray-400">
              Sign in to continue your EcoCycle journey.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label
                htmlFor="email"
                className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300"
              >
                Email Address
              </label>

              <input
                id="email"
                type="email"
                autoComplete="email"
                placeholder="you@example.com"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                required
                className={inputClass}
              />
            </div>

            <div>
              <label
                htmlFor="password"
                className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300"
              >
                Password
              </label>

              <div className="relative">
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  placeholder="Enter your password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  required
                  className={`${inputClass} pr-12`}
                />

                <button
                  type="button"
                  onClick={() => setShowPassword((previous) => !previous)}
                  className="absolute inset-y-0 right-3 flex items-center text-gray-500 hover:text-green-600 dark:text-gray-400"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full rounded-xl bg-green-600 px-5 py-3.5 font-semibold text-white transition hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isLoading ? "Signing In..." : "Sign In"}
            </button>
          </form>

          <div className="my-6 flex items-center gap-4">
            <div className="h-px flex-1 bg-gray-200 dark:bg-gray-700" />
            <span className="text-sm text-gray-500">OR</span>
            <div className="h-px flex-1 bg-gray-200 dark:bg-gray-700" />
          </div>

          <GoogleSignInButton />

          <p className="mt-6 text-center text-sm text-gray-600 dark:text-gray-400">
            Don&apos;t have an account?{" "}
            <Link
              href="/register"
              className="font-semibold text-green-600 hover:text-green-700 dark:text-green-400"
            >
              Create an Account
            </Link>
          </p>
        </div>
      </div>
    </main>
  );
}

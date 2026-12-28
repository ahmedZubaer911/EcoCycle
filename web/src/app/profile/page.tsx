"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  UserRound,
  Mail,
  Phone,
  MapPin,
  ShieldCheck,
  CalendarDays,
  Pencil,
  Loader2,
  AlertCircle,
  RefreshCw,
  ArrowLeft,
} from "lucide-react";
import { authClient } from "@/lib/auth-client";

interface UserProfile {
  id: string;
  name: string;
  email: string;
  image?: string | null;
  phoneNumber?: string;
  address?: string;
  role?: string;
  createdAt?: string;
}

interface ProfileResponse {
  success: boolean;
  message: string;
  data: UserProfile;
}

export default function ProfilePage() {
  const router = useRouter();

  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchProfile = async () => {
    setIsLoading(true);
    setError("");

    try {
      const tokenResult = await authClient.token();
      const token = tokenResult.data?.token;

      if (!token) {
        throw new Error("Authentication token not found. Please log in again.");
      }

      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/users/me`,
        {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
          },
          credentials: "include",
          cache: "no-store",
        },
      );

      const result: ProfileResponse = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to load profile.");
      }

      setProfile(result.data);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong while loading your profile.",
      );
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    let isMounted = true;

    const loadProfile = async () => {
      try {
        const tokenResult = await authClient.token();
        const token = tokenResult.data?.token;

        if (!token) {
          throw new Error(
            "Authentication token not found. Please log in again.",
          );
        }

        const response = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/api/users/me`,
          {
            method: "GET",
            headers: {
              Authorization: `Bearer ${token}`,
            },
            credentials: "include",
            cache: "no-store",
          },
        );

        const result: ProfileResponse = await response.json();

        if (!response.ok) {
          throw new Error(result.message || "Failed to load profile.");
        }

        if (isMounted) {
          setProfile(result.data);
        }
      } catch (err) {
        if (isMounted) {
          setError(
            err instanceof Error
              ? err.message
              : "Something went wrong while loading your profile.",
          );
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    };

    void loadProfile();

    return () => {
      isMounted = false;
    };
  }, []);

  const handleLogout = async () => {
    await authClient.signOut();
    router.push("/login");
    router.refresh();
  };

  const formatDate = (date?: string) => {
    if (!date) return "Not available";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) return "Not available";

    return parsedDate.toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  if (isLoading) {
    return (
      <main className="flex min-h-[70vh] items-center justify-center bg-gray-50 px-4 dark:bg-gray-950">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="h-9 w-9 animate-spin text-green-600" />
          <p className="text-sm text-gray-600 dark:text-gray-400">
            Loading your profile...
          </p>
        </div>
      </main>
    );
  }

  if (error || !profile) {
    return (
      <main className="flex min-h-[70vh] items-center justify-center bg-gray-50 px-4 dark:bg-gray-950">
        <div className="w-full max-w-md rounded-2xl border border-gray-200 bg-white p-8 text-center shadow-sm dark:border-gray-800 dark:bg-gray-900">
          <AlertCircle className="mx-auto mb-4 h-12 w-12 text-red-500" />

          <h1 className="text-xl font-bold text-gray-900 dark:text-white">
            Unable to Load Profile
          </h1>

          <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">
            {error || "Profile information could not be found."}
          </p>

          <button
            onClick={fetchProfile}
            className="mt-6 inline-flex items-center gap-2 rounded-lg bg-green-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-green-700"
          >
            <RefreshCw size={16} />
            Try Again
          </button>
        </div>
      </main>
    );
  }

  const profileFields = [
    {
      label: "Full Name",
      value: profile.name,
      icon: UserRound,
    },
    {
      label: "Email Address",
      value: profile.email,
      icon: Mail,
    },
    {
      label: "Phone Number",
      value: profile.phoneNumber || "Not provided",
      icon: Phone,
    },
    {
      label: "Address",
      value: profile.address || "Not provided",
      icon: MapPin,
    },
    {
      label: "Account Role",
      value: profile.role || "Not available",
      icon: ShieldCheck,
    },
    {
      label: "Member Since",
      value: formatDate(profile.createdAt),
      icon: CalendarDays,
    },
  ];

  return (
    <main className="min-h-screen bg-gray-50 px-4 py-10 transition-colors duration-300 dark:bg-gray-950 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-4xl">
        <Link
          href="/"
          className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-gray-600 transition hover:text-green-600 dark:text-gray-400 dark:hover:text-green-400"
        >
          <ArrowLeft size={17} />
          Back to Home
        </Link>

        <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm dark:border-gray-800 dark:bg-gray-900">
          <div className="h-36 bg-linear-to-r from-green-700 via-green-600 to-emerald-500 sm:h-44" />

          <div className="px-6 pb-8 sm:px-10">
            <div className="-mt-14 flex flex-col gap-5 sm:-mt-16 sm:flex-row sm:items-end sm:justify-between">
              <div className="flex items-end gap-4">
                <div className="relative flex h-28 w-28 shrink-0 items-center justify-center overflow-hidden rounded-2xl border-4 border-white bg-green-100 shadow-md dark:border-gray-900 dark:bg-green-950 sm:h-32 sm:w-32">
                  {profile.image ? (
                    <Image
                      src={profile.image}
                      alt={profile.name}
                      fill
                      sizes="128px"
                      className="object-cover"
                    />
                  ) : (
                    <UserRound className="h-14 w-14 text-green-700 dark:text-green-400" />
                  )}
                </div>

                <div className="pb-1">
                  <h1 className="text-xl font-bold text-gray-900 dark:text-white sm:text-2xl">
                    {profile.name}
                  </h1>
                  <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                    {profile.role || "EcoCycle Member"}
                  </p>
                </div>
              </div>

              <Link
                href="/profile/edit"
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-green-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-green-700"
              >
                <Pencil size={16} />
                Edit Profile
              </Link>
            </div>

            <div className="mt-10">
              <h2 className="text-lg font-bold text-gray-900 dark:text-white">
                Personal Information
              </h2>

              <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                Your account details and personal information.
              </p>

              <div className="mt-6 grid gap-4 sm:grid-cols-2">
                {profileFields.map((field) => {
                  const Icon = field.icon;

                  return (
                    <div
                      key={field.label}
                      className="rounded-xl border border-gray-200 bg-gray-50 p-4 transition-colors dark:border-gray-800 dark:bg-gray-950"
                    >
                      <div className="flex items-center gap-2 text-green-700 dark:text-green-400">
                        <Icon size={18} />
                        <span className="text-sm font-medium">
                          {field.label}
                        </span>
                      </div>

                      <p className="mt-3 wrap-break-word text-sm font-semibold text-gray-900 dark:text-gray-100">
                        {field.value}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="mt-8 border-t border-gray-200 pt-6 dark:border-gray-800">
              <button
                onClick={handleLogout}
                className="text-sm font-semibold text-red-600 transition hover:text-red-700 dark:text-red-400 dark:hover:text-red-300"
              >
                Sign out of your account
              </button>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}

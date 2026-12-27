"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  FiArrowRight,
  FiRefreshCw,
  FiPackage,
  FiAlertCircle,
} from "react-icons/fi";

interface WasteCategory {
  _id: string;
  name: string;
  description: string;
  image: string;
  acceptedWaste: string[];
  pricePerKg?: number;
}

export default function ServicesPage() {
  const [categories, setCategories] = useState<WasteCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    let isMounted = true;

    const loadCategories = async () => {
      try {
        setError("");

        const apiUrl = process.env.NEXT_PUBLIC_API_URL;

        if (!apiUrl) {
          throw new Error("API URL is not configured.");
        }

        const response = await fetch(`${apiUrl}/api/categories`, {
          cache: "no-store",
        });

        if (!response.ok) {
          throw new Error("Unable to load available services.");
        }

        const result = await response.json();

        if (result.success === false) {
          throw new Error(result.message || "Failed to load services.");
        }

        const categoryData = Array.isArray(result)
          ? result
          : Array.isArray(result.data)
            ? result.data
            : [];

        if (isMounted) {
          setCategories(categoryData);
        }
      } catch (err) {
        if (isMounted) {
          setError(
            err instanceof Error
              ? err.message
              : "Something went wrong. Please try again.",
          );
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    loadCategories();

    return () => {
      isMounted = false;
    };
  }, [retry]);

  return (
    <main className="min-h-screen bg-white py-16 transition-colors duration-300 dark:bg-gray-950">
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Page Heading */}
        <div className="mx-auto mb-12 max-w-3xl text-center">
          <span className="mb-4 inline-block rounded-full bg-green-100 px-4 py-2 text-sm font-semibold text-green-700 dark:bg-green-950 dark:text-green-400">
            Our Services
          </span>

          <h1 className="mb-5 text-3xl font-bold text-gray-900 sm:text-4xl lg:text-5xl dark:text-white">
            Waste Management Made Easier
          </h1>

          <p className="text-base leading-7 text-gray-600 sm:text-lg dark:text-gray-400">
            Explore the available waste collection categories and request a
            pickup through EcoCycle. Our available services are based on the
            categories managed by our administrators.
          </p>
        </div>

        {/* Dynamic Service Cards */}
        <div className="mb-8 flex items-center justify-between gap-4">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
            Available Collection Services
          </h2>

          {!loading && (
            <span className="text-sm text-gray-500 dark:text-gray-400">
              {categories.length} available
            </span>
          )}
        </div>

        {loading ? (
          <div className="flex min-h-64 items-center justify-center">
            <div className="flex flex-col items-center gap-3">
              <div className="h-10 w-10 animate-spin rounded-full border-4 border-green-200 border-t-green-600" />
              <p className="text-sm text-gray-500 dark:text-gray-400">
                Loading available services...
              </p>
            </div>
          </div>
        ) : error ? (
          <div className="flex min-h-64 flex-col items-center justify-center rounded-2xl border border-red-200 bg-red-50 p-8 text-center dark:border-red-900 dark:bg-red-950/30">
            <FiAlertCircle className="mb-3 text-3xl text-red-500" />

            <p className="mb-4 text-gray-700 dark:text-gray-300">{error}</p>

            <button
              onClick={() => setRetry((previous) => previous + 1)}
              className="inline-flex items-center gap-2 rounded-lg bg-green-600 px-5 py-2.5 font-semibold text-white transition hover:bg-green-700"
            >
              <FiRefreshCw />
              Try Again
            </button>
          </div>
        ) : categories.length === 0 ? (
          <div className="flex min-h-64 flex-col items-center justify-center rounded-2xl border border-dashed border-gray-300 bg-gray-50 p-8 text-center dark:border-gray-700 dark:bg-gray-900">
            <FiPackage className="mb-4 text-5xl text-gray-400" />

            <h3 className="mb-2 text-xl font-semibold text-gray-800 dark:text-white">
              No Services Available
            </h3>

            <p className="max-w-md text-gray-500 dark:text-gray-400">
              There are currently no active waste collection categories. Please
              check again later.
            </p>
          </div>
        ) : (
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {categories.map((category) => (
              <article
                key={category._id}
                className="group overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl dark:border-gray-800 dark:bg-gray-900"
              >
                {/* Category Image */}
                <div className="relative h-56 overflow-hidden bg-gray-100 dark:bg-gray-800">
                  {category.image && (
                    <Image
                      src={category.image}
                      alt={category.name}
                      fill
                      unoptimized
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                      className="object-cover transition duration-500 group-hover:scale-105"
                    />
                  )}
                </div>

                {/* Category Information */}
                <div className="p-6">
                  <h3 className="mb-3 text-xl font-bold text-gray-900 dark:text-white">
                    {category.name}
                  </h3>

                  <p className="mb-5 line-clamp-3 min-h-18 leading-6 text-gray-600 dark:text-gray-400">
                    {category.description}
                  </p>

                  {category.acceptedWaste?.length > 0 && (
                    <div className="mb-5">
                      <p className="mb-2 text-sm font-semibold text-gray-700 dark:text-gray-300">
                        Accepted Waste
                      </p>

                      <div className="flex flex-wrap gap-2">
                        {category.acceptedWaste.map((waste, index) => (
                          <span
                            key={`${category._id}-${index}`}
                            className="rounded-full bg-green-50 px-3 py-1 text-xs font-medium text-green-700 dark:bg-green-950 dark:text-green-400"
                          >
                            {waste}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {category.pricePerKg !== undefined && (
                    <p className="mb-5 font-semibold text-gray-800 dark:text-gray-200">
                      Price: ৳{category.pricePerKg} / kg
                    </p>
                  )}

                  <Link
                    href="/collection"
                    className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-green-600 px-5 py-3 font-semibold text-white transition hover:bg-green-700"
                  >
                    Request Pickup
                    <FiArrowRight />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}

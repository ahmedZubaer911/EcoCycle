"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  FiArrowRight,
  FiRefreshCw,
  FiPackage,
  FiAlertCircle,
  FiInfo,
} from "react-icons/fi";

interface WasteCategory {
  _id: string;
  name: string;
  description: string;
  image: string;
  acceptedWaste: string[];
  pricePerKg?: number;
}

export default function WasteCategoriesPage() {
  const [categories, setCategories] = useState<WasteCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    const loadCategories = async () => {
      try {
        const apiUrl = process.env.NEXT_PUBLIC_API_URL;

        if (!apiUrl) {
          throw new Error("API URL is not configured.");
        }

        const response = await fetch(`${apiUrl}/api/categories`, {
          cache: "no-store",
          signal: controller.signal,
        });

        if (!response.ok) {
          throw new Error("Unable to load waste categories.");
        }

        const result = await response.json();

        if (result.success === false) {
          throw new Error(result.message || "Failed to load categories.");
        }

        const categoryData = Array.isArray(result)
          ? result
          : Array.isArray(result.data)
            ? result.data
            : [];

        setCategories(categoryData);
      } catch (err) {
        if (err instanceof Error && err.name === "AbortError") {
          return;
        }

        setError(
          err instanceof Error
            ? err.message
            : "Something went wrong. Please try again.",
        );
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    loadCategories();

    return () => {
      controller.abort();
    };
  }, [retry]);

  const handleRetry = () => {
    setLoading(true);
    setError("");
    setRetry((previous) => previous + 1);
  };

  return (
    <main className="min-h-screen bg-white py-16 transition-colors duration-300 dark:bg-gray-950">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Page Header */}
        <section className="mb-14 text-center">
          <span className="mb-4 inline-block rounded-full bg-green-100 px-4 py-2 text-sm font-semibold text-green-700 dark:bg-green-950 dark:text-green-400">
            Explore EcoCycle
          </span>

          <h1 className="mb-5 text-3xl font-bold text-gray-900 sm:text-4xl lg:text-5xl dark:text-white">
            Explore Waste Categories
          </h1>

          <p className="mx-auto max-w-2xl text-base leading-7 text-gray-600 sm:text-lg dark:text-gray-400">
            Discover the types of waste we collect and learn how you can
            contribute to a cleaner and more sustainable environment.
          </p>
        </section>

        {/* Categories Heading */}
        <section>
          <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
                Available Categories
              </h2>

              <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
                Explore the currently active waste collection categories.
              </p>
            </div>

            {!loading && !error && (
              <span className="hidden rounded-full bg-green-100 px-4 py-2 text-sm font-semibold text-green-700 dark:bg-green-950 dark:text-green-400 sm:inline-flex">
                {categories.length} Categories
              </span>
            )}
          </div>

          {/* Loading State */}
          {loading ? (
            <div className="flex min-h-64 flex-col items-center justify-center gap-4">
              <div className="h-10 w-10 animate-spin rounded-full border-4 border-green-200 border-t-green-600" />

              <p className="text-gray-500 dark:text-gray-400">
                Loading waste categories...
              </p>
            </div>
          ) : error ? (
            /* Error State */
            <div className="flex min-h-64 flex-col items-center justify-center rounded-2xl border border-red-200 bg-red-50 p-8 text-center dark:border-red-900 dark:bg-red-950/30">
              <FiAlertCircle className="mb-4 text-4xl text-red-500" />

              <h3 className="mb-2 text-xl font-semibold text-gray-800 dark:text-white">
                Failed to Load Categories
              </h3>

              <p className="mb-5 text-gray-600 dark:text-gray-400">{error}</p>

              <button
                onClick={handleRetry}
                className="inline-flex items-center gap-2 rounded-lg bg-green-600 px-5 py-3 font-semibold text-white transition hover:bg-green-700"
              >
                <FiRefreshCw />
                Try Again
              </button>
            </div>
          ) : categories.length === 0 ? (
            /* Empty State */
            <div className="flex min-h-64 flex-col items-center justify-center rounded-2xl border border-dashed border-gray-300 bg-gray-50 p-8 text-center dark:border-gray-700 dark:bg-gray-900">
              <FiPackage className="mb-4 text-5xl text-gray-400" />

              <h3 className="mb-2 text-xl font-semibold text-gray-800 dark:text-white">
                No Categories Available
              </h3>

              <p className="max-w-md text-gray-500 dark:text-gray-400">
                There are currently no active waste categories. Please check
                back later.
              </p>
            </div>
          ) : (
            /* Dynamic Category Cards */
            <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
              {categories.map((category) => (
                <article
                  key={category._id}
                  className="group overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl dark:border-gray-800 dark:bg-gray-900"
                >
                  {/* Category Image */}
                  <div className="relative h-56 bg-gray-100 dark:bg-gray-800">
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

                  {/* Category Details */}
                  <div className="p-6">
                    <h3 className="mb-3 text-xl font-bold text-gray-900 dark:text-white">
                      {category.name}
                    </h3>

                    <p className="mb-5 min-h-18 line-clamp-3 leading-6 text-gray-600 dark:text-gray-400">
                      {category.description}
                    </p>

                    {/* Accepted Waste */}
                    {category.acceptedWaste?.length > 0 && (
                      <div className="mb-5">
                        <h4 className="mb-2 text-sm font-semibold text-gray-800 dark:text-gray-200">
                          Accepted Waste
                        </h4>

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

                    {/* Price */}
                    {category.pricePerKg !== undefined && (
                      <div className="mb-5 flex items-center justify-between border-t border-gray-100 pt-4 dark:border-gray-800">
                        <span className="text-sm text-gray-500 dark:text-gray-400">
                          Price per kg
                        </span>

                        <span className="font-bold text-green-700 dark:text-green-400">
                          ৳{category.pricePerKg}
                        </span>
                      </div>
                    )}

                    {/* Action Buttons */}
                    <div className="flex flex-col gap-3">
                      <Link
                        href={`/waste-categories/${category._id}`}
                        className="inline-flex items-center justify-center gap-2 rounded-xl border border-green-600 px-4 py-3 font-semibold text-green-700 transition hover:bg-green-50 dark:text-green-400 dark:hover:bg-green-950"
                      >
                        <FiInfo />
                        View Details
                      </Link>

                      <Link
                        href="/collection"
                        className="inline-flex items-center justify-center gap-2 rounded-xl bg-green-600 px-4 py-3 font-semibold text-white transition hover:bg-green-700"
                      >
                        Request Pickup
                        <FiArrowRight />
                      </Link>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}

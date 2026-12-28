"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  FiArrowLeft,
  FiArrowRight,
  FiRefreshCw,
  FiAlertCircle,
  FiPackage,
  FiCheckCircle,
} from "react-icons/fi";

interface WasteCategory {
  _id: string;
  name: string;
  description: string;
  image: string;
  acceptedWaste: string[];
  pricePerKg?: number;
}

export default function WasteCategoryDetailsContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const [categoryId, setCategoryId] = useState("");

  useEffect(() => {
    let isMounted = true;

    params.then(({ id }) => {
      if (isMounted) {
        setCategoryId(id);
      }
    });

    return () => {
      isMounted = false;
    };
  }, [params]);

  const [category, setCategory] = useState<WasteCategory | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [retry, setRetry] = useState(0);
  const [relatedCategories, setRelatedCategories] = useState<WasteCategory[]>(
    [],
  );

  useEffect(() => {
    if (!categoryId) return;
    const controller = new AbortController();

    const fetchCategory = async () => {
      try {
        const apiUrl = process.env.NEXT_PUBLIC_API_URL;

        if (!apiUrl) {
          throw new Error("API URL is not configured.");
        }

        const response = await fetch(`${apiUrl}/api/categories/${categoryId}`, {
          cache: "no-store",
          signal: controller.signal,
        });

        if (!response.ok) {
          if (response.status === 404) {
            throw new Error(
              "This category does not exist or is no longer available.",
            );
          }

          throw new Error("Unable to load category details.");
        }

        const result = await response.json();

        if (result.success === false) {
          throw new Error(result.message || "Failed to load category.");
        }

        const categoryData = result.data ?? result.category ?? result;

        if (!categoryData || !categoryData._id) {
          throw new Error("Invalid category information received.");
        }

        setCategory(categoryData);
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

    fetchCategory();

    return () => {
      controller.abort();
    };
  }, [categoryId, retry]);

  useEffect(() => {
    if (!categoryId) return;
    const controller = new AbortController();

    const fetchRelatedCategories = async () => {
      try {
        const apiUrl = process.env.NEXT_PUBLIC_API_URL;

        if (!apiUrl) return;

        const response = await fetch(`${apiUrl}/api/categories`, {
          cache: "no-store",
          signal: controller.signal,
        });

        if (!response.ok) return;

        const result = await response.json();

        const categoryData = Array.isArray(result)
          ? result
          : Array.isArray(result.data)
            ? result.data
            : [];

        if (!controller.signal.aborted) {
          setRelatedCategories(
            categoryData
              .filter((item: WasteCategory) => item._id !== categoryId)
              .slice(0, 3),
          );
        }
      } catch (error) {
        if (error instanceof Error && error.name !== "AbortError") {
          console.error("Failed to load related categories:", error);
        }
      }
    };

    fetchRelatedCategories();

    return () => controller.abort();
  }, [categoryId]);

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-white dark:bg-gray-950">
        <div className="flex flex-col items-center gap-4">
          <div className="h-10 w-10 animate-spin rounded-full border-4 border-green-200 border-t-green-600" />
          <p className="text-gray-500 dark:text-gray-400">
            Loading category details...
          </p>
        </div>
      </main>
    );
  }

  if (error || !category) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-white px-4 dark:bg-gray-950">
        <div className="max-w-md text-center">
          <FiAlertCircle className="mx-auto mb-4 text-5xl text-red-500" />

          <h1 className="mb-3 text-2xl font-bold text-gray-900 dark:text-white">
            Category Not Available
          </h1>

          <p className="mb-6 text-gray-600 dark:text-gray-400">
            {error || "We couldn't find this category."}
          </p>

          {error && !error.includes("does not exist") && (
            <button
              onClick={() => {
                setLoading(true);
                setError("");
                setRetry((previous) => previous + 1);
              }}
              className="mb-4 inline-flex items-center gap-2 rounded-lg bg-green-600 px-5 py-3 font-semibold text-white hover:bg-green-700"
            >
              <FiRefreshCw />
              Try Again
            </button>
          )}

          <div>
            <Link
              href="/waste-categories"
              className="inline-flex items-center gap-2 font-semibold text-green-600 hover:text-green-700"
            >
              <FiArrowLeft />
              Back to Categories
            </Link>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-white py-12 transition-colors duration-300 dark:bg-gray-950">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* Back Navigation */}
        <Link
          href="/waste-categories"
          className="mb-8 inline-flex items-center gap-2 font-medium text-gray-600 transition hover:text-green-600 dark:text-gray-400 dark:hover:text-green-400"
        >
          <FiArrowLeft />
          Back to Categories
        </Link>

        {/* Category Content */}
        <div className="grid items-start gap-10 lg:grid-cols-2">
          {/* Category Image */}
          <div className="relative min-h-75 overflow-hidden rounded-3xl bg-gray-100 sm:min-h-112.5 dark:bg-gray-900">
            {category.image && (
              <Image
                src={category.image}
                alt={category.name}
                fill
                priority
                unoptimized
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover"
              />
            )}
          </div>

          {/* Category Information */}
          <div className="py-2">
            <span className="mb-4 inline-block rounded-full bg-green-100 px-4 py-2 text-sm font-semibold text-green-700 dark:bg-green-950 dark:text-green-400">
              Waste Category
            </span>

            <h1 className="mb-5 text-3xl font-bold text-gray-900 sm:text-4xl dark:text-white">
              {category.name}
            </h1>

            <p className="mb-8 leading-8 text-gray-600 dark:text-gray-400">
              {category.description}
            </p>

            {/* Accepted Waste */}
            <div className="mb-8">
              <h2 className="mb-4 text-xl font-bold text-gray-900 dark:text-white">
                Accepted Waste Materials
              </h2>

              {category.acceptedWaste?.length > 0 ? (
                <div className="space-y-3">
                  {category.acceptedWaste.map((waste, index) => (
                    <div
                      key={`${category._id}-${index}`}
                      className="flex items-center gap-3 text-gray-700 dark:text-gray-300"
                    >
                      <FiCheckCircle className="shrink-0 text-green-600 dark:text-green-400" />
                      {waste}
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-gray-500 dark:text-gray-400">
                  No accepted waste materials specified.
                </p>
              )}
            </div>

            {/* Price */}
            {category.pricePerKg !== undefined && (
              <div className="mb-8 rounded-2xl bg-green-50 p-5 dark:bg-green-950/40">
                <p className="mb-1 text-sm text-gray-600 dark:text-gray-400">
                  Collection Price
                </p>

                <p className="text-3xl font-bold text-green-700 dark:text-green-400">
                  ৳{category.pricePerKg}
                  <span className="ml-2 text-base font-medium">/ kg</span>
                </p>
              </div>
            )}

            {/* Actions */}
            <div className="flex flex-col gap-4 sm:flex-row">
              <Link
                href="/collection"
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-green-600 px-6 py-4 font-semibold text-white transition hover:bg-green-700"
              >
                Request Pickup
                <FiArrowRight />
              </Link>

              <Link
                href="/waste-categories"
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-gray-300 px-6 py-4 font-semibold text-gray-700 transition hover:bg-gray-100 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-gray-900"
              >
                <FiPackage />
                All Categories
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Explore Other Categories */}
      {relatedCategories.length > 0 && (
        <section className="mt-20 border-t border-gray-200 pt-14 dark:border-gray-800">
          <div className="mb-8">
            <span className="mb-3 inline-block text-sm font-semibold uppercase tracking-wider text-green-600 dark:text-green-400">
              Explore More
            </span>

            <h2 className="text-2xl font-bold text-gray-900 sm:text-3xl dark:text-white">
              Explore Other Categories
            </h2>

            <p className="mt-2 text-gray-600 dark:text-gray-400">
              Discover more waste categories and find out what you can recycle.
            </p>
          </div>

          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {relatedCategories.map((item) => (
              <article
                key={item._id}
                className="group overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl dark:border-gray-800 dark:bg-gray-900"
              >
                <div className="relative h-52 bg-gray-100 dark:bg-gray-800">
                  {item.image && (
                    <Image
                      src={item.image}
                      alt={item.name}
                      fill
                      unoptimized
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                      className="object-cover transition duration-500 group-hover:scale-105"
                    />
                  )}
                </div>

                <div className="p-5">
                  <h3 className="mb-2 text-xl font-bold text-gray-900 dark:text-white">
                    {item.name}
                  </h3>

                  <p className="mb-5 line-clamp-2 min-h-12 text-sm leading-6 text-gray-600 dark:text-gray-400">
                    {item.description}
                  </p>

                  <Link
                    href={`/waste-categories/${item._id}`}
                    className="inline-flex items-center gap-2 font-semibold text-green-600 transition hover:text-green-700 dark:text-green-400"
                  >
                    View Details
                    <FiArrowRight />
                  </Link>
                </div>
              </article>
            ))}
          </div>

          <div className="mt-8 text-center">
            <Link
              href="/waste-categories"
              className="inline-flex items-center gap-2 rounded-xl border border-green-600 px-6 py-3 font-semibold text-green-700 transition hover:bg-green-50 dark:text-green-400 dark:hover:bg-green-950"
            >
              View All Categories
              <FiArrowRight />
            </Link>
          </div>
        </section>
      )}
    </main>
  );
}

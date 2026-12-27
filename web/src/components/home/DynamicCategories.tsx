"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";

interface Category {
  _id: string;
  name: string;
  description: string;
  image: string;
  acceptedWaste: string[];
  pricePerKg?: number;
}

const API_URL = process.env.NEXT_PUBLIC_API_URL;

export default function DynamicCategories() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const response = await fetch(`${API_URL}/api/categories`);

        if (!response.ok) {
          throw new Error("Failed to load waste categories.");
        }

        const result = await response.json();
        setCategories(result.data);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Something went wrong.");
      } finally {
        setLoading(false);
      }
    };

    fetchCategories();
  }, []);

  return (
    <section className="px-5 py-20 sm:px-8 lg:px-16">
      <div className="mx-auto max-w-7xl">
        <div className="mb-12 text-center">
          <p className="mb-3 font-semibold uppercase tracking-widest text-green-600">
            What We Collect
          </p>

          <h2 className="text-3xl font-bold text-gray-900 sm:text-4xl">
            Explore Waste Categories
          </h2>

          <p className="mx-auto mt-4 max-w-2xl text-gray-600">
            Discover the types of waste you can recycle with EcoCycle.
          </p>
        </div>

        {loading && (
          <p className="py-12 text-center text-gray-500">
            Loading categories...
          </p>
        )}

        {!loading && error && (
          <p className="py-12 text-center text-red-500">{error}</p>
        )}

        {!loading && !error && categories.length === 0 && (
          <p className="py-12 text-center text-gray-500">
            No waste categories are available right now.
          </p>
        )}

        {!loading && !error && categories.length > 0 && (
          <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
            {categories.map((category) => (
              <article
                key={category._id}
                className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
              >
                <div className="h-52 overflow-hidden">
                  <Image
                    src={category.image}
                    alt={category.name}
                    className="h-full w-full object-cover transition duration-300 hover:scale-105"
                  />
                </div>

                <div className="p-6">
                  <h3 className="text-xl font-bold text-gray-900">
                    {category.name}
                  </h3>

                  <p className="mt-3 line-clamp-3 text-sm leading-6 text-gray-600">
                    {category.description}
                  </p>

                  <Link
                    href={`/waste-categories/${category._id}`}
                    className="mt-5 inline-block font-semibold text-green-700 transition hover:text-green-800"
                  >
                    Learn More →
                  </Link>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

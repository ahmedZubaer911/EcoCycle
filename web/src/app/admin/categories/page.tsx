"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Plus,
  Search,
  RefreshCw,
  Loader2,
  Pencil,
  Trash2,
  Power,
  X,
  Tag,
} from "lucide-react";
import { toast } from "sonner";

import DashboardLayout from "@/components/dashboard/shared/DashboardLayout";
import ImageUpload from "@/components/shared/ImageUpload";
import { authClient } from "@/lib/auth-client";
import Image from "next/image";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

interface Category {
  _id: string;
  name: string;
  description: string;
  image: string;
  acceptedWaste: string[];
  pricePerKg?: number;
  isActive: boolean;
  createdAt: string;
}

type CategoryStatus = "ALL" | "ACTIVE" | "INACTIVE";

const emptyForm = {
  name: "",
  description: "",
  image: "",
  imagePublicId: "",
  acceptedWaste: "",
  pricePerKg: "",
};

export default function AdminCategoriesPage() {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();
  const user = session?.user as { role?: string } | undefined;

  const [categories, setCategories] = useState<Category[]>([]);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<CategoryStatus>("ALL");
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);
  const [error, setError] = useState("");

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState(emptyForm);

  const getToken = async () => {
    const { data, error } = await authClient.token();

    if (error || !data?.token) {
      throw new Error("Authentication token is unavailable.");
    }

    return data.token;
  };

  const fetchCategories = useCallback(async (signal: AbortSignal) => {
    try {
      setError("");
      const token = await getToken();

      const response = await fetch(`${API_URL}/api/categories/all`, {
        headers: { Authorization: `Bearer ${token}` },
        credentials: "include",
        cache: "no-store",
        signal,
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to load categories.");
      }

      if (!signal.aborted) {
        setCategories(result.data ?? []);
      }
    } catch (err) {
      if (err instanceof Error && err.name === "AbortError") return;
      if (!signal.aborted) {
        setError(
          err instanceof Error ? err.message : "Failed to load categories.",
        );
      }
    } finally {
      if (!signal.aborted) setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (isPending) return;

    if (!session) {
      router.replace("/login");
      return;
    }

    if (user?.role !== "ADMIN") {
      if (user?.role === "OPERATOR") router.replace("/operator/dashboard");
      else if (user?.role === "CUSTOMER") router.replace("/dashboard");
      return;
    }

    const controller = new AbortController();

    Promise.resolve().then(() => {
      if (!controller.signal.aborted) {
        void fetchCategories(controller.signal);
      }
    });

    return () => controller.abort();
  }, [isPending, session, user?.role, router, fetchCategories, reloadKey]);

  const filteredCategories = categories.filter((category) => {
    const query = search.trim().toLowerCase();

    const matchesSearch =
      !query ||
      category.name.toLowerCase().includes(query) ||
      category.description.toLowerCase().includes(query);

    const matchesStatus =
      status === "ALL" ||
      (status === "ACTIVE" && category.isActive) ||
      (status === "INACTIVE" && !category.isActive);

    return matchesSearch && matchesStatus;
  });

  const openCreateForm = () => {
    setEditingId(null);
    setFormData(emptyForm);
    setError("");
    setShowForm(true);
  };

  const openEditForm = (category: Category) => {
    setEditingId(category._id);
    setFormData({
      name: category.name,
      description: category.description,
      image: category.image,
      imagePublicId: "",
      acceptedWaste: category.acceptedWaste.join(", "),
      pricePerKg: category.pricePerKg?.toString() ?? "",
    });
    setError("");
    setShowForm(true);
  };

  const handleSave = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!formData.image) {
      toast.error("Please upload a category image.");
      return;
    }

    try {
      setIsSaving(true);
      setError("");

      const token = await getToken();

      const payload = {
        name: formData.name.trim(),
        description: formData.description.trim(),
        image: formData.image,
        acceptedWaste: formData.acceptedWaste
          .split(",")
          .map((item) => item.trim())
          .filter(Boolean),
        ...(formData.pricePerKg.trim()
          ? { pricePerKg: Number(formData.pricePerKg) }
          : {}),
      };

      const response = await fetch(
        editingId
          ? `${API_URL}/api/categories/${editingId}`
          : `${API_URL}/api/categories`,
        {
          method: editingId ? "PATCH" : "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          credentials: "include",
          body: JSON.stringify(payload),
        },
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to save category.");
      }

      toast.success(
        editingId
          ? "Category updated successfully!"
          : "Category created successfully!",
      );

      setShowForm(false);
      setFormData(emptyForm);
      setEditingId(null);
      setIsLoading(true);
      setReloadKey((previous) => previous + 1);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Failed to save category.";
      setError(message);
      toast.error(message);
    } finally {
      setIsSaving(false);
    }
  };

  const handleToggleStatus = async (category: Category) => {
    try {
      const token = await getToken();

      const response = await fetch(
        `${API_URL}/api/categories/${category._id}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          credentials: "include",
          body: JSON.stringify({ isActive: !category.isActive }),
        },
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to update category.");
      }

      toast.success(
        category.isActive
          ? "Category deactivated successfully!"
          : "Category activated successfully!",
      );

      setReloadKey((previous) => previous + 1);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Something went wrong.");
    }
  };

  const handleDelete = async (category: Category) => {
    if (
      !window.confirm(
        `Permanently delete "${category.name}"? Categories with collection history cannot be deleted.`,
      )
    ) {
      return;
    }

    try {
      const token = await getToken();

      const response = await fetch(
        `${API_URL}/api/categories/${category._id}`,
        {
          method: "DELETE",
          headers: { Authorization: `Bearer ${token}` },
          credentials: "include",
        },
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to delete category.");
      }

      toast.success("Category deleted successfully!");
      setReloadKey((previous) => previous + 1);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Something went wrong.");
    }
  };

  const handleRefresh = () => {
    setIsLoading(true);
    setReloadKey((previous) => previous + 1);
  };

  if (isPending || !session || user?.role !== "ADMIN") {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-green-600" />
      </div>
    );
  }

  return (
    <DashboardLayout
      role="ADMIN"
      title="Category Management"
      description="Create and manage waste categories and their collection prices."
    >
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-bold text-gray-900 dark:text-white">
              All Waste Categories
            </h2>
            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
              Manage the waste categories available for collection.
            </p>
          </div>

          <div className="flex gap-2">
            <button
              type="button"
              onClick={handleRefresh}
              disabled={isLoading}
              className="inline-flex items-center gap-2 rounded-lg border border-gray-200 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100 disabled:opacity-50 dark:border-gray-700 dark:text-gray-200 dark:hover:bg-gray-800"
            >
              <RefreshCw
                size={16}
                className={isLoading ? "animate-spin" : ""}
              />
              Refresh
            </button>

            <button
              type="button"
              onClick={openCreateForm}
              className="inline-flex items-center gap-2 rounded-lg bg-green-600 px-4 py-2 text-sm font-semibold text-white hover:bg-green-700"
            >
              <Plus size={16} />
              Add Category
            </button>
          </div>
        </div>

        {error && (
          <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/30 dark:text-red-300">
            {error}
            <button
              type="button"
              onClick={handleRefresh}
              className="ml-3 font-semibold underline"
            >
              Try again
            </button>
          </div>
        )}

        <div className="rounded-xl border border-gray-200 bg-white p-4 dark:border-gray-800 dark:bg-gray-900">
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            <div className="relative">
              <Search
                size={18}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
              />
              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search categories..."
                className="w-full rounded-lg border border-gray-200 bg-white py-2.5 pl-10 pr-3 text-sm outline-none focus:border-green-500 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
              />
            </div>

            <select
              value={status}
              onChange={(event) =>
                setStatus(event.target.value as CategoryStatus)
              }
              className="rounded-lg border border-gray-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-green-500 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
            >
              <option value="ALL">All Categories</option>
              <option value="ACTIVE">Active</option>
              <option value="INACTIVE">Inactive</option>
            </select>
          </div>
        </div>

        <div className="overflow-hidden rounded-xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-gray-900">
          <div className="flex items-center justify-between border-b border-gray-200 p-4 dark:border-gray-800">
            <div className="flex items-center gap-2">
              <Tag size={20} className="text-green-600" />
              <h3 className="font-semibold text-gray-900 dark:text-white">
                Waste Categories
              </h3>
            </div>
            <span className="text-sm text-gray-500 dark:text-gray-400">
              {filteredCategories.length} found
            </span>
          </div>

          {isLoading ? (
            <div className="flex min-h-60 items-center justify-center">
              <Loader2 className="h-8 w-8 animate-spin text-green-600" />
            </div>
          ) : filteredCategories.length === 0 ? (
            <div className="flex min-h-60 flex-col items-center justify-center px-4 text-center">
              <Tag size={40} className="mb-3 text-gray-400" />
              <h3 className="font-semibold text-gray-800 dark:text-white">
                No categories found
              </h3>
              <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                Add a category or adjust your search filters.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-gray-100 dark:divide-gray-800">
              {filteredCategories.map((category) => (
                <div
                  key={category._id}
                  className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="flex min-w-0 gap-4">
                    <Image
                      src={category.image}
                      alt={category.name}
                      className="h-20 w-20 shrink-0 rounded-lg object-cover"
                    />

                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h4 className="font-semibold text-gray-900 dark:text-white">
                          {category.name}
                        </h4>
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-medium ${
                            category.isActive
                              ? "bg-green-100 text-green-700 dark:bg-green-950/40 dark:text-green-300"
                              : "bg-red-100 text-red-700 dark:bg-red-950/40 dark:text-red-300"
                          }`}
                        >
                          {category.isActive ? "Active" : "Inactive"}
                        </span>
                      </div>

                      <p className="mt-1 line-clamp-2 text-sm text-gray-500 dark:text-gray-400">
                        {category.description}
                      </p>

                      <p className="mt-1 text-sm text-gray-600 dark:text-gray-300">
                        {category.pricePerKg !== undefined
                          ? `৳${category.pricePerKg} / kg`
                          : "Price not set"}
                      </p>

                      <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                        Accepted: {category.acceptedWaste.join(", ") || "—"}
                      </p>
                    </div>
                  </div>

                  <div className="flex shrink-0 flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => openEditForm(category)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-gray-200 px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100 dark:border-gray-700 dark:text-gray-200 dark:hover:bg-gray-800"
                    >
                      <Pencil size={15} />
                      Edit
                    </button>

                    <button
                      type="button"
                      onClick={() => void handleToggleStatus(category)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-gray-200 px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100 dark:border-gray-700 dark:text-gray-200 dark:hover:bg-gray-800"
                    >
                      <Power size={15} />
                      {category.isActive ? "Deactivate" : "Activate"}
                    </button>

                    <button
                      type="button"
                      onClick={() => void handleDelete(category)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 px-3 py-2 text-sm font-medium text-red-600 hover:bg-red-50 dark:border-red-900 dark:text-red-400 dark:hover:bg-red-950/30"
                    >
                      <Trash2 size={15} />
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {showForm && (
          <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/50 p-4">
            <div className="my-auto max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl bg-white p-6 shadow-xl dark:bg-gray-900">
              <div className="mb-6 flex items-center justify-between">
                <div>
                  <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                    {editingId ? "Edit Category" : "Create Category"}
                  </h2>
                  <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                    Enter category details and upload an image.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  disabled={isSaving}
                  className="rounded-lg p-2 text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800"
                >
                  <X size={20} />
                </button>
              </div>

              <form onSubmit={handleSave} className="space-y-4">
                <div>
                  <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
                    Category Name
                  </label>
                  <input
                    required
                    minLength={2}
                    maxLength={100}
                    value={formData.name}
                    onChange={(event) =>
                      setFormData((previous) => ({
                        ...previous,
                        name: event.target.value,
                      }))
                    }
                    placeholder="e.g. Plastic Waste"
                    className="w-full rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-gray-900 outline-none focus:border-green-500 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
                    Description
                  </label>
                  <textarea
                    required
                    minLength={5}
                    maxLength={500}
                    rows={3}
                    value={formData.description}
                    onChange={(event) =>
                      setFormData((previous) => ({
                        ...previous,
                        description: event.target.value,
                      }))
                    }
                    placeholder="Describe this waste category..."
                    className="w-full resize-y rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-gray-900 outline-none focus:border-green-500 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
                  />
                </div>

                <ImageUpload
                  uploadType="category"
                  value={formData.image}
                  onChange={(url, publicId) =>
                    setFormData((previous) => ({
                      ...previous,
                      image: url,
                      imagePublicId: publicId,
                    }))
                  }
                  required
                  disabled={isSaving}
                />

                <div>
                  <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
                    Accepted Waste Examples
                  </label>
                  <input
                    required
                    value={formData.acceptedWaste}
                    onChange={(event) =>
                      setFormData((previous) => ({
                        ...previous,
                        acceptedWaste: event.target.value,
                      }))
                    }
                    placeholder="Plastic bottles, containers, packaging"
                    className="w-full rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-gray-900 outline-none focus:border-green-500 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
                  />
                  <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                    Separate examples with commas.
                  </p>
                </div>

                <div>
                  <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
                    Price per KG (৳)
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={formData.pricePerKg}
                    onChange={(event) =>
                      setFormData((previous) => ({
                        ...previous,
                        pricePerKg: event.target.value,
                      }))
                    }
                    placeholder="e.g. 15"
                    className="w-full rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-gray-900 outline-none focus:border-green-500 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
                  />
                </div>

                <div className="flex justify-end gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowForm(false)}
                    disabled={isSaving}
                    className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-gray-800"
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    disabled={isSaving}
                    className="inline-flex items-center gap-2 rounded-lg bg-green-600 px-4 py-2 text-sm font-semibold text-white hover:bg-green-700 disabled:opacity-60"
                  >
                    {isSaving && <Loader2 size={16} className="animate-spin" />}
                    {isSaving
                      ? "Saving..."
                      : editingId
                        ? "Update Category"
                        : "Create Category"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}

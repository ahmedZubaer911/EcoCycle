"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  MapPin,
  Plus,
  RefreshCw,
  Search,
  Loader2,
  Pencil,
  Trash2,
  Power,
  X,
} from "lucide-react";

import DashboardLayout from "@/components/dashboard/shared/DashboardLayout";
import { authClient } from "@/lib/auth-client";
import { toast } from "sonner";

interface ServiceArea {
  _id: string;
  name: string;
  city: string;
  district: string;
  description: string;
  postalCode?: string;
  isActive: boolean;
  createdAt: string;
}

type AreaStatus = "ALL" | "ACTIVE" | "INACTIVE";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

const emptyForm = {
  name: "",
  city: "",
  district: "",
  description: "",
  postalCode: "",
};

export default function AdminAreasPage() {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();

  const user = session?.user as { role?: string } | undefined;

  const [areas, setAreas] = useState<ServiceArea[]>([]);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<AreaStatus>("ALL");

  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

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

  const fetchAreas = useCallback(async (signal: AbortSignal) => {
    try {
      setError("");

      const token = await getToken();

      const response = await fetch(`${API_URL}/api/service-areas/all`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
        credentials: "include",
        cache: "no-store",
        signal,
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to load service areas.");
      }

      if (signal.aborted) return;

      setAreas(result.data ?? []);
    } catch (err) {
      if (err instanceof Error && err.name === "AbortError") return;

      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong while loading service areas.",
      );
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
      if (user?.role === "OPERATOR") {
        router.replace("/operator/dashboard");
      } else if (user?.role === "CUSTOMER") {
        router.replace("/dashboard");
      }
      return;
    }

    const controller = new AbortController();

    Promise.resolve().then(() => {
      if (!controller.signal.aborted) {
        void fetchAreas(controller.signal);
      }
    });

    return () => controller.abort();
  }, [isPending, session, user?.role, router, fetchAreas, reloadKey]);

  const filteredAreas = areas.filter((area) => {
    const query = search.trim().toLowerCase();

    const matchesSearch =
      !query ||
      area.name.toLowerCase().includes(query) ||
      area.city.toLowerCase().includes(query) ||
      area.district.toLowerCase().includes(query);

    const matchesStatus =
      status === "ALL" ||
      (status === "ACTIVE" && area.isActive) ||
      (status === "INACTIVE" && !area.isActive);

    return matchesSearch && matchesStatus;
  });

  const handleOpenCreate = () => {
    setEditingId(null);
    setFormData(emptyForm);
    setError("");
    setShowForm(true);
  };

  const handleOpenEdit = (area: ServiceArea) => {
    setEditingId(area._id);
    setFormData({
      name: area.name,
      city: area.city,
      district: area.district,
      description: area.description,
      postalCode: area.postalCode ?? "",
    });
    setError("");
    setShowForm(true);
  };

  const handleSave = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    try {
      setIsSaving(true);
      setError("");
      setSuccess("");

      const token = await getToken();

      const response = await fetch(
        editingId
          ? `${API_URL}/api/service-areas/${editingId}`
          : `${API_URL}/api/service-areas`,
        {
          method: editingId ? "PATCH" : "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          credentials: "include",
          body: JSON.stringify({
            ...formData,
            postalCode: formData.postalCode.trim() || undefined,
          }),
        },
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to save service area.");
      }

      toast.success(
        editingId
          ? "Service area updated successfully!"
          : "Service area created successfully!",
      );

      setShowForm(false);
      setFormData(emptyForm);
      setEditingId(null);
      setIsLoading(true);
      setReloadKey((previous) => previous + 1);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Something went wrong.";

      setError(message);
      toast.error(message);
    } finally {
      setIsSaving(false);
    }
  };

  const handleToggleStatus = async (area: ServiceArea) => {
    try {
      setError("");
      setSuccess("");

      const token = await getToken();

      const response = await fetch(`${API_URL}/api/service-areas/${area._id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        credentials: "include",
        body: JSON.stringify({ isActive: !area.isActive }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to update service area.");
      }

      toast.success(
        area.isActive
          ? "Service area deactivated successfully!"
          : "Service area activated successfully!",
      );

      setReloadKey((previous) => previous + 1);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Something went wrong.");
    }
  };

  const handleDelete = async (area: ServiceArea) => {
    const confirmed = window.confirm(
      `Delete "${area.name}"? This action cannot be undone. Areas with collection request history cannot be deleted.`,
    );

    if (!confirmed) return;

    try {
      setError("");
      setSuccess("");

      const token = await getToken();

      const response = await fetch(`${API_URL}/api/service-areas/${area._id}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
        credentials: "include",
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to delete service area.");
      }

      toast.success("Service area deleted successfully!");
      setReloadKey((previous) => previous + 1);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Something went wrong.");
    }
  };

  const handleRefresh = () => {
    setIsLoading(true);
    setSuccess("");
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
      title="Service Area Management"
      description="Create and manage the areas where EcoCycle provides collection services."
    >
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-bold text-gray-900 dark:text-white">
              All Service Areas
            </h2>
            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
              Manage service availability across different locations.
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
              onClick={handleOpenCreate}
              className="inline-flex items-center gap-2 rounded-lg bg-green-600 px-4 py-2 text-sm font-semibold text-white hover:bg-green-700"
            >
              <Plus size={16} />
              Add Service Area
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

        {success && (
          <div className="rounded-lg border border-green-200 bg-green-50 p-4 text-sm text-green-700 dark:border-green-900 dark:bg-green-950/30 dark:text-green-300">
            {success}
          </div>
        )}

        {showForm && (
          <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/50 p-4">
            <div className="my-auto w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl dark:bg-gray-900">
              <div className="mb-6 flex items-center justify-between">
                <div>
                  <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                    {editingId ? "Edit Service Area" : "Create Service Area"}
                  </h2>
                  <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                    Enter the service area information.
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
                {(
                  [
                    ["name", "Area Name", "e.g. Dhanmondi"],
                    ["city", "City", "e.g. Dhaka"],
                    ["district", "District", "e.g. Dhaka"],
                    ["postalCode", "Postal Code (Optional)", "e.g. 1205"],
                  ] as const
                ).map(([field, label, placeholder]) => (
                  <div key={field}>
                    <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
                      {label}
                    </label>
                    <input
                      type="text"
                      value={formData[field]}
                      onChange={(event) =>
                        setFormData((previous) => ({
                          ...previous,
                          [field]: event.target.value,
                        }))
                      }
                      required={field !== "postalCode"}
                      minLength={field === "postalCode" ? undefined : 2}
                      maxLength={field === "postalCode" ? 20 : 100}
                      placeholder={placeholder}
                      className="w-full rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-gray-900 outline-none focus:border-green-500 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
                    />
                  </div>
                ))}

                <div>
                  <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
                    Short Description
                  </label>
                  <textarea
                    value={formData.description}
                    onChange={(event) =>
                      setFormData((previous) => ({
                        ...previous,
                        description: event.target.value,
                      }))
                    }
                    required
                    minLength={5}
                    maxLength={300}
                    rows={3}
                    placeholder="Describe the service coverage area..."
                    className="w-full resize-y rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-gray-900 outline-none focus:border-green-500 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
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
                        ? "Update Area"
                        : "Create Area"}
                  </button>
                </div>
              </form>
            </div>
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
                placeholder="Search by area, city, or district..."
                className="w-full rounded-lg border border-gray-200 bg-white py-2.5 pl-10 pr-3 text-sm outline-none focus:border-green-500 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
              />
            </div>

            <select
              value={status}
              onChange={(event) => setStatus(event.target.value as AreaStatus)}
              className="rounded-lg border border-gray-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-green-500 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
            >
              <option value="ALL">All Service Areas</option>
              <option value="ACTIVE">Active Areas</option>
              <option value="INACTIVE">Inactive Areas</option>
            </select>
          </div>
        </div>

        <div className="overflow-hidden rounded-xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-gray-900">
          <div className="flex items-center justify-between border-b border-gray-200 p-4 dark:border-gray-800">
            <div className="flex items-center gap-2">
              <MapPin size={20} className="text-green-600" />
              <h3 className="font-semibold text-gray-900 dark:text-white">
                Service Areas
              </h3>
            </div>
            <span className="text-sm text-gray-500 dark:text-gray-400">
              {filteredAreas.length} found
            </span>
          </div>

          {isLoading ? (
            <div className="flex min-h-60 items-center justify-center">
              <Loader2 className="h-8 w-8 animate-spin text-green-600" />
            </div>
          ) : filteredAreas.length === 0 ? (
            <div className="flex min-h-60 flex-col items-center justify-center px-4 text-center">
              <MapPin size={40} className="mb-3 text-gray-400" />
              <h3 className="font-semibold text-gray-800 dark:text-white">
                No service areas found
              </h3>
              <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                Add a service area or adjust your search filters.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-gray-100 dark:divide-gray-800">
              {filteredAreas.map((area) => (
                <div
                  key={area._id}
                  className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h4 className="font-semibold text-gray-900 dark:text-white">
                        {area.name}
                      </h4>
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-medium ${
                          area.isActive
                            ? "bg-green-100 text-green-700 dark:bg-green-950/40 dark:text-green-300"
                            : "bg-red-100 text-red-700 dark:bg-red-950/40 dark:text-red-300"
                        }`}
                      >
                        {area.isActive ? "Active" : "Inactive"}
                      </span>
                    </div>

                    <p className="mt-1 text-sm text-gray-600 dark:text-gray-300">
                      {area.city}, {area.district}
                      {area.postalCode ? ` • ${area.postalCode}` : ""}
                    </p>

                    <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                      {area.description}
                    </p>
                  </div>

                  <div className="flex shrink-0 flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => handleOpenEdit(area)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-gray-200 px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100 dark:border-gray-700 dark:text-gray-200 dark:hover:bg-gray-800"
                    >
                      <Pencil size={15} />
                      Edit
                    </button>

                    <button
                      type="button"
                      onClick={() => void handleToggleStatus(area)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-gray-200 px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100 dark:border-gray-700 dark:text-gray-200 dark:hover:bg-gray-800"
                    >
                      <Power size={15} />
                      {area.isActive ? "Deactivate" : "Activate"}
                    </button>

                    <button
                      type="button"
                      onClick={() => void handleDelete(area)}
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
      </div>
    </DashboardLayout>
  );
}

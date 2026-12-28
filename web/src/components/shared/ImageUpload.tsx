"use client";

import { useRef, useState } from "react";
import { ImagePlus, Loader2, X } from "lucide-react";
import { authClient } from "@/lib/auth-client";
import Image from "next/image";

const API_URL = process.env.NEXT_PUBLIC_API_URL;
const MAX_IMAGE_SIZE = 5 * 1024 * 1024;

type UploadType = "category" | "profile" | "waste" | "collection-proof";

interface ImageUploadProps {
  uploadType: UploadType;
  value: string;
  onChange: (url: string, publicId: string) => void;
  required?: boolean;
  disabled?: boolean;
}

export default function ImageUpload({
  uploadType,
  value,
  onChange,
  required = false,
  disabled = false,
}: ImageUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState("");

  const handleUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];

    if (!file) return;

    setError("");

    const allowedTypes = ["image/jpeg", "image/png", "image/webp"];

    if (!allowedTypes.includes(file.type)) {
      setError("Only JPEG, PNG and WebP images are allowed.");
      event.target.value = "";
      return;
    }

    if (file.size > MAX_IMAGE_SIZE) {
      setError("Image size cannot exceed 5 MB.");
      event.target.value = "";
      return;
    }

    try {
      setIsUploading(true);

      const { data, error: tokenError } = await authClient.token();

      if (tokenError || !data?.token) {
        throw new Error("Authentication token is unavailable.");
      }

      const formData = new FormData();
      formData.append("image", file);
      formData.append("uploadType", uploadType);

      const response = await fetch(`${API_URL}/api/uploads`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${data.token}`,
        },
        credentials: "include",
        body: formData,
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Image upload failed.");
      }

      onChange(result.data.url, result.data.publicId);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Image upload failed.");
    } finally {
      setIsUploading(false);
      event.target.value = "";
    }
  };

  const handleRemove = () => {
    onChange("", "");
    setError("");
  };

  return (
    <div className="space-y-3">
      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
        Image {required && <span className="text-red-500">*</span>}
      </label>

      {value ? (
        <div className="relative w-full max-w-xs overflow-hidden rounded-xl border border-gray-200 dark:border-gray-700">
          <Image
            src={value}
            alt="Uploaded preview"
            className="h-48 w-full object-cover"
          />

          <button
            type="button"
            onClick={handleRemove}
            disabled={disabled || isUploading}
            className="absolute right-2 top-2 rounded-full bg-black/70 p-2 text-white hover:bg-red-600 disabled:opacity-50"
            aria-label="Remove image"
          >
            <X size={16} />
          </button>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={disabled || isUploading}
          className="flex min-h-36 w-full max-w-xs flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-gray-300 bg-gray-50 text-gray-500 transition hover:border-green-500 hover:bg-green-50 disabled:opacity-50 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-400 dark:hover:bg-green-950/20"
        >
          {isUploading ? (
            <Loader2 size={28} className="animate-spin text-green-600" />
          ) : (
            <ImagePlus size={28} />
          )}

          <span className="text-sm font-medium">
            {isUploading ? "Uploading..." : "Choose an image"}
          </span>

          <span className="text-xs">JPEG, PNG or WebP · Max 5 MB</span>
        </button>
      )}

      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        onChange={handleUpload}
        disabled={disabled || isUploading}
        className="hidden"
      />

      {error && (
        <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
      )}
    </div>
  );
}

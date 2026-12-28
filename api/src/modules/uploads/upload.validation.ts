import { z } from "zod";

export const uploadTypeSchema = z.enum([
  "category",
  "profile",
  "waste",
  "collection-proof",
]);

export type UploadType = z.infer<typeof uploadTypeSchema>;

export const MAX_IMAGE_SIZE = 5 * 1024 * 1024;

export const ALLOWED_IMAGE_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
] as const;

export const uploadFolders: Record<UploadType, string> = {
  category: "ecocycle/categories",
  profile: "ecocycle/profiles",
  waste: "ecocycle/waste",
  "collection-proof": "ecocycle/collection-proofs",
};

import { z } from "zod";

const collectionCategorySchema = z.object({
  categoryId: z.string().trim().min(1, "Category is required."),
  estimatedWeight: z
    .number()
    .positive("Estimated weight must be greater than zero.")
    .max(10000, "Estimated weight is too large."),
});

export const createCollectionRequestSchema = z.object({
  categories: z
    .array(collectionCategorySchema)
    .min(1, "Select at least one waste category."),

  description: z.string().trim().max(1000).optional(),
  wasteImage: z.string().url().optional(),

  pickupAddress: z
    .string()
    .trim()
    .min(5, "Pickup address must be at least 5 characters.")
    .max(300),

  city: z.string().trim().min(2).max(100),

  serviceAreaId: z.string().trim().min(1, "Please select a service area."),

  preferredDate: z.coerce
    .date()
    .refine(
      (date) => date >= new Date(new Date().setHours(0, 0, 0, 0)),
      "Preferred date cannot be in the past.",
    ),

  preferredTimeSlot: z.enum(["MORNING", "AFTERNOON", "EVENING"]),

  instructions: z.string().trim().max(1000).optional(),
});

export type CreateCollectionRequestInput = z.infer<
  typeof createCollectionRequestSchema
>;

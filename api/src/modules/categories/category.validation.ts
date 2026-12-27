import { z } from "zod";

const categoryFields = {
  name: z.string().trim().min(2).max(100),
  description: z.string().trim().min(5).max(500),
  image: z.string().trim().url(),
  acceptedWaste: z.array(z.string().trim().min(1).max(100)).optional(),
  pricePerKg: z.number().nonnegative().optional(),
  isActive: z.boolean().optional(),
};

export const createCategorySchema = z.object(categoryFields);

export const updateCategorySchema = z
  .object({
    name: categoryFields.name.optional(),
    description: categoryFields.description.optional(),
    image: categoryFields.image.optional(),
    acceptedWaste: categoryFields.acceptedWaste,
    pricePerKg: categoryFields.pricePerKg,
    isActive: categoryFields.isActive,
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one field is required for an update",
  });

export type CreateCategoryInput = z.infer<typeof createCategorySchema>;

export type UpdateCategoryInput = z.infer<typeof updateCategorySchema>;

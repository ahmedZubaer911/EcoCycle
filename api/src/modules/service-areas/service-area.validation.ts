import { z } from "zod";

export const createServiceAreaSchema = z.object({
  name: z.string().trim().min(2).max(100),
  city: z.string().trim().min(2).max(100),
  district: z.string().trim().min(2).max(100),
  description: z.string().trim().min(5).max(300),
  postalCode: z.string().trim().max(20).optional(),
});

export const updateServiceAreaSchema = z
  .object({
    name: z.string().trim().min(2).max(100).optional(),
    city: z.string().trim().min(2).max(100).optional(),
    district: z.string().trim().min(2).max(100).optional(),
    description: z.string().trim().min(5).max(300).optional(),
    postalCode: z.string().trim().max(20).optional(),
    isActive: z.boolean().optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one field is required to update the service area",
  });

export type CreateServiceAreaInput = z.infer<typeof createServiceAreaSchema>;

export type UpdateServiceAreaInput = z.infer<typeof updateServiceAreaSchema>;

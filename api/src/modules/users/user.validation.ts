import { z } from "zod";

const userDetailsSchema = z.object({
  name: z.string().trim().min(2).max(100),
  email: z.string().trim().email().toLowerCase(),
  phoneNumber: z.string().trim().min(7).max(20),
  address: z.string().trim().min(5).max(300),
});

const passwordSchema = z
  .string()
  .min(8, "Password must be at least 8 characters")
  .max(128, "Password cannot exceed 128 characters")
  .regex(/[A-Z]/, "Password must contain at least one uppercase letter")
  .regex(/[a-z]/, "Password must contain at least one lowercase letter")
  .regex(/[0-9]/, "Password must contain at least one number")
  .regex(
    /[^A-Za-z0-9]/,
    "Password must contain at least one special character",
  );

export const customerRegistrationSchema = userDetailsSchema.extend({
  password: passwordSchema,
});

export const createOperatorSchema = z.object({
  name: z.string().trim().min(2).max(100),
  email: z.string().trim().email().toLowerCase(),
  phoneNumber: z.string().trim().min(7).max(20),
  password: passwordSchema,
});

export const updateProfileSchema = z
  .object({
    name: z.string().trim().min(2).max(100).optional(),
    phoneNumber: z.string().trim().min(7).max(20).optional(),
    address: z.string().trim().min(5).max(300).optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one field is required to update your profile",
  });

export type CustomerRegistrationInput = z.infer<
  typeof customerRegistrationSchema
>;

export type CreateOperatorInput = z.infer<typeof createOperatorSchema>;

export type UpdateProfileInput = z.infer<typeof updateProfileSchema>;

export const assignOperatorServiceAreasSchema = z.object({
  serviceAreaIds: z
    .array(z.string().regex(/^[a-f\d]{24}$/i, "Invalid Service Area ID."))
    .max(50, "You can assign a maximum of 50 service areas.")
    .refine(
      (ids) => new Set(ids).size === ids.length,
      "Duplicate Service Area IDs are not allowed.",
    ),
});

export type AssignOperatorServiceAreasInput = z.infer<
  typeof assignOperatorServiceAreasSchema
>;

export const updateOperatorSchema = z
  .object({
    name: z.string().trim().min(2).max(100).optional(),
    phoneNumber: z.string().trim().min(7).max(20).optional(),
    address: z.string().trim().min(5).max(300).optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one field is required.",
  });

export type UpdateOperatorInput = z.infer<typeof updateOperatorSchema>;

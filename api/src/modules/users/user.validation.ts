import { z } from "zod";

const userDetailsSchema = z.object({
  name: z.string().trim().min(2).max(100),
  email: z.string().trim().email().toLowerCase(),
  phoneNumber: z.string().trim().min(7).max(20),
  address: z.string().trim().min(5).max(300),
});

export const customerRegistrationSchema = userDetailsSchema.extend({
  password: z.string().min(8).max(128),
});

export const createOperatorSchema = userDetailsSchema.extend({
  password: z.string().min(8).max(128),
});

export const updateProfileSchema = z.object({
  name: z.string().trim().min(2).max(100).optional(),
  phoneNumber: z.string().trim().min(7).max(20).optional(),
  address: z.string().trim().min(5).max(300).optional(),
});

export type CustomerRegistrationInput = z.infer<
  typeof customerRegistrationSchema
>;

export type CreateOperatorInput = z.infer<typeof createOperatorSchema>;

export type UpdateProfileInput = z.infer<typeof updateProfileSchema>;

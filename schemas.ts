import { z } from "zod";

export const bookSchema = z.object({
  title: z.string().trim().min(1),
  author: z.string().trim().min(1),
  available: z.number().int().min(0).optional(),
  imageUrl: z.string().url().optional(),
});

export const credentialsSchema = z.object({
  email: z.email().transform((email) => email.toLowerCase()),
  password: z.string().min(8),
});

export const registrationSchema = credentialsSchema.extend({
  firstName: z.string().trim().min(1),
  lastName: z.string().trim().min(1),
  group: z.string().trim().min(1),
});

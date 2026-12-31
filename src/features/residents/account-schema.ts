import { z } from "zod";

export const MIN_PASSWORD_LENGTH = 12;
export const MAX_PASSWORD_LENGTH = 128;
export const emailSchema = z.string().trim().toLowerCase().pipe(z.email().max(254));
export const passwordSchema = z.string().min(MIN_PASSWORD_LENGTH).max(MAX_PASSWORD_LENGTH);

export const loginSchema = z.object({
  email: emailSchema,
  password: z.string().min(1).max(MAX_PASSWORD_LENGTH),
});

export const registrationDetailsSchema = z.object({
  name: z.string().trim().min(3).max(100),
  contactPhone: z.string().trim().max(25).regex(/^[+0-9٠-٩ ()-]*$/),
  password: passwordSchema,
  privacy: z.literal("on"),
});

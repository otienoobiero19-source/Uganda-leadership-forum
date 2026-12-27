import { z } from "zod";
import { COUNTRIES } from "./countries";

const name = z
  .string()
  .trim()
  .min(2, "Enter at least 2 characters")
  .max(80, "Keep this under 80 characters");

export const registrationSchema = z.object({
  first_name: name,
  last_name: name,
  email: z
    .string()
    .trim()
    .toLowerCase()
    .max(255, "Keep this under 255 characters")
    .email("Enter a valid email address"),
  phone: z
    .string()
    .trim()
    .max(30, "Keep this under 30 characters")
    .refine((v) => /^[0-9+()\-.\s]*$/.test(v) && v.replace(/\D/g, "").length >= 7, {
      message: "Enter a phone number with at least 7 digits",
    }),
  country: z
    .string()
    .trim()
    .refine((v) => (COUNTRIES as readonly string[]).includes(v), {
      message: "Select your country",
    }),
  city: z.string().trim().min(1, "Enter your city").max(100, "Keep this under 100 characters"),
  organisation: z
    .string()
    .trim()
    .min(1, "Enter your university or organisation")
    .max(160, "Keep this under 160 characters"),
});

export type RegistrationInput = z.infer<typeof registrationSchema>;
export type RegistrationField = keyof RegistrationInput;

export const REGISTRATION_FIELDS = Object.keys(registrationSchema.shape) as RegistrationField[];

/** Returns the error message for one field, or undefined when it is valid. */
export function validateField(field: RegistrationField, value: string): string | undefined {
  const result = registrationSchema.shape[field].safeParse(value);
  return result.success ? undefined : result.error.issues[0]?.message;
}

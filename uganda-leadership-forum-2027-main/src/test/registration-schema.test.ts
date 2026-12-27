import { describe, expect, it } from "vitest";
import { registrationSchema, validateField } from "@/lib/registration-schema";

describe("pre-registration rules", () => {
  it("needs names of at least 2 characters", () => {
    expect(validateField("first_name", "A")).toBeDefined();
    expect(validateField("first_name", "Al")).toBeUndefined();
    expect(validateField("last_name", " B ")).toBeDefined();
  });

  it("needs a valid email", () => {
    expect(validateField("email", "not-an-email")).toBeDefined();
    expect(validateField("email", "amina@example.com")).toBeUndefined();
  });

  it("needs a phone number with at least 7 digits", () => {
    expect(validateField("phone", "+256 700")).toBeDefined();
    expect(validateField("phone", "+256 700 123 456")).toBeUndefined();
    expect(validateField("phone", "call me maybe")).toBeDefined();
  });

  it("requires country, city and organisation", () => {
    expect(validateField("country", "")).toBeDefined();
    expect(validateField("country", "Uganda")).toBeUndefined();
    expect(validateField("city", "  ")).toBeDefined();
    expect(validateField("organisation", "")).toBeDefined();
  });

  it("lower-cases the email so duplicates are caught regardless of case", () => {
    const parsed = registrationSchema.parse({
      first_name: "Amina",
      last_name: "Okello",
      email: "Amina@Example.COM",
      phone: "0700123456",
      country: "Uganda",
      city: "Kampala",
      organisation: "Makerere University",
    });
    expect(parsed.email).toBe("amina@example.com");
  });
});

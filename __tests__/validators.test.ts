// __tests__/validators.test.ts
import { buyerCreateSchema } from "../src/validators/buyer";

test("budgetMax must be >= budgetMin", () => {
  const result = buyerCreateSchema.safeParse({
    fullName: "Test User",
    phone: "9876543210",
    city: "Chandigarh",
    propertyType: "Plot",
    purpose: "Buy",
    timeline: "Exploring",
    source: "Website",
    budgetMin: 500000,
    budgetMax: 400000
  });
  expect(result.success).toBe(false);
});

test("bhk is required for Apartment and Villa", () => {
  const result = buyerCreateSchema.safeParse({
    fullName: "Test User",
    phone: "9876543210",
    city: "Chandigarh",
    propertyType: "Apartment",
    purpose: "Buy",
    timeline: "Exploring",
    source: "Website"
  });
  expect(result.success).toBe(false);
  if (!result.success) {
    const hasBhkError = result.error.issues.some((e: any) => 
      e.message.includes("bhk is required")
    );
    expect(hasBhkError).toBe(true);
  }
});

test("valid buyer data passes validation", () => {
  const result = buyerCreateSchema.safeParse({
    fullName: "Test User",
    phone: "9876543210",
    city: "Chandigarh",
    propertyType: "Apartment",
    bhk: "2",
    purpose: "Buy",
    timeline: "Exploring",
    source: "Website",
    budgetMin: 100000,
    budgetMax: 200000
  });
  expect(result.success).toBe(true);
});

test("phone must be 10-15 digits", () => {
  const result = buyerCreateSchema.safeParse({
    fullName: "Test User",
    phone: "123", // Too short
    city: "Chandigarh",
    propertyType: "Plot",
    purpose: "Buy",
    timeline: "Exploring",
    source: "Website"
  });
  expect(result.success).toBe(false);
});

test("fullName must be 2-80 characters", () => {
  const result = buyerCreateSchema.safeParse({
    fullName: "A", // Too short
    phone: "9876543210",
    city: "Chandigarh",
    propertyType: "Plot",
    purpose: "Buy",
    timeline: "Exploring",
    source: "Website"
  });
  expect(result.success).toBe(false);
});
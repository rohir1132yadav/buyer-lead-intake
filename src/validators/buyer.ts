// src/validators/buyer.ts
import { z } from "zod";

export const cityEnum = z.enum(["Chandigarh", "Mohali", "Zirakpur", "Panchkula", "Other"]);
export const propertyTypeEnum = z.enum(["Apartment", "Villa", "Plot", "Office", "Retail"]);
export const bhkEnum = z.enum(["1", "2", "3", "4", "Studio"]).transform((val) => {
  const mapping: Record<string, string> = {
    "1": "ONE",
    "2": "TWO",
    "3": "THREE",
    "4": "FOUR",
    "Studio": "STUDIO"
  };
  return mapping[val] as "ONE" | "TWO" | "THREE" | "FOUR" | "STUDIO";
});
export const purposeEnum = z.enum(["Buy", "Rent"]);
export const timelineEnum = z.enum(["0-3m", "3-6m", ">6m", "Exploring"]).transform((val) => {
  const mapping: Record<string, string> = {
    "0-3m": "ZERO_3M",
    "3-6m": "THREE_6M",
    ">6m": "GT_6M",
    "Exploring": "Exploring"
  };
  return mapping[val] as "ZERO_3M" | "THREE_6M" | "GT_6M" | "Exploring";
});
export const sourceEnum = z.enum(["Website", "Referral", "Walk-in", "Call", "Other"]).transform((val) => {
  const mapping: Record<string, string> = {
    "Website": "Website",
    "Referral": "Referral",
    "Walk-in": "Walk_in",
    "Call": "Call",
    "Other": "Other"
  };
  return mapping[val] as "Website" | "Referral" | "Walk_in" | "Call" | "Other";
});
export const statusEnum = z.enum(["New", "Qualified", "Contacted", "Visited", "Negotiation", "Converted", "Dropped"]);

export const buyerCreateSchema = z.object({
  fullName: z.string().min(2).max(80),
  email: z.string().email().optional().or(z.literal("").transform(() => undefined)),
  phone: z.string().regex(/^\d{10,15}$/, "Phone must be 10–15 digits"),
  city: cityEnum,
  propertyType: propertyTypeEnum,
  bhk: z.union([bhkEnum, z.undefined()]).optional(),
  purpose: purposeEnum,
  budgetMin: z.number().int().nonnegative().nullable().optional(),
  budgetMax: z.number().int().nonnegative().nullable().optional(),
  timeline: timelineEnum,
  source: sourceEnum,
  notes: z.string().max(1000).optional().nullable(),
  tags: z.array(z.string()).optional().default([]),
}).superRefine((data, ctx) => {
  if ((data.propertyType === "Apartment" || data.propertyType === "Villa") && !data.bhk) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: "bhk is required for Apartment/Villa",
      path: ["bhk"]
    });
  }
  if (data.budgetMin != null && data.budgetMax != null) {
    if (data.budgetMax < data.budgetMin) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "budgetMax must be >= budgetMin",
        path: ["budgetMax"]
      });
    }
  }
});

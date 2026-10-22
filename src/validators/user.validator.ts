import { z } from "zod";

export const updateProfileSchema = z
  .strictObject({
    name: z.string().trim().min(2).max(100).optional(),
    phone: z.string().trim().max(50).optional(),
    company: z.string().trim().max(200).optional(),
    region: z.string().trim().max(100).optional(),
    location: z.string().trim().max(200).optional(),
    territory: z.string().trim().max(100).optional(),
    timezone: z.string().trim().max(100).optional(),
    jobRole: z.string().trim().max(100).optional(),
    role: z.enum(["customer", "representative", "admin"]).optional(),
    profilePic: z.string().max(2_000).optional(),
  })
  .refine(
    (value) => Object.keys(value).length > 0,
    "Provide at least one field to update",
  );

export const searchUsersSchema = z.strictObject({
  keyword: z.string().trim().max(100).default(""),
});
import { z } from "zod";

export const contactSchema = z.strictObject({
  name: z.string().trim().min(2).max(100),
  email: z.string().email().max(254),
  phone: z.string().trim().max(50).optional(),
  topic: z.string().trim().max(100).optional(),
  message: z.string().trim().min(5).max(3000),
});

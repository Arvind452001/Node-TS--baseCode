import { z } from "zod";

export const machineQuerySchema = z.strictObject({
  category: z.string().optional(),
  priceRange: z.enum(["any", "under-75", "75-125", "over-125"]).optional(),
  search: z.string().max(100).optional(),
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().default(20),
});

export const createMachineSchema = z.strictObject({
  slug: z.string().min(2).max(100),
  modelCode: z.string().min(2).max(50),
  name: z.string().min(2).max(100),
  title: z.string().min(2).max(150),
  category: z.enum(["cnc turning", "cnc milling", "laser", "cnc platforms"]),
  startingPrice: z.number().positive(),
  description: z.string().max(2000).optional(),
  tagline: z.string().max(200).optional(),
  imageUrl: z.string().min(1),
  workEnvelope: z.string().max(100).optional(),
  spindleSpeed: z.string().max(100).optional(),
  footprint: z.string().max(100).optional(),
  control: z.string().max(100).optional(),
  applicationFit: z.string().max(1000).optional(),
  highlights: z.array(z.string()).optional(),
  options: z
    .array(
      z.strictObject({
        groupName: z.string(),
        label: z.string(),
        extraPrice: z.number().default(0),
        isDefault: z.boolean().default(false),
      })
    )
    .optional(),
  isActive: z.boolean().default(true),
});

export const updateMachineSchema = createMachineSchema.partial();

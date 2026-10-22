import { z } from "zod";
import { ENQUIRY_STATUSES } from "../models/enquiry.model.js";

export const enquiryQuerySchema = z.strictObject({
  status: z.enum(ENQUIRY_STATUSES).optional(),
  search: z.string().max(100).optional(),
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().default(20),
});

export const createEnquirySchema = z.strictObject({
  firstName: z.string().trim().max(100).optional(),
  lastName: z.string().trim().max(100).optional(),
  name: z.string().trim().max(100).optional(),
  email: z.string().email().max(254),
  phone: z.string().trim().max(50).optional(),
  company: z.string().trim().max(200).optional(),
  location: z.string().trim().max(200).optional(),
  country: z.string().trim().max(100).optional(),

  // Machine info
  machine: z.string().optional(),
  machineTitle: z.string().optional(),
  machineCode: z.string().optional(),
  type: z.string().optional(),
  spindle: z.string().optional(),
  tooling: z.string().optional(),
  coolant: z.string().optional(),
  enclosure: z.string().optional(),
  quantity: z.number().int().positive().default(1),
  indicativePrice: z.number().nonnegative().optional(),

  // Project details
  timeline: z.string().optional(),
  subject: z.string().optional(),
  message: z.string().optional(),
  notes: z.string().optional(),
  status: z.enum(ENQUIRY_STATUSES).optional(),
  assignedRepresentative: z.string().optional(),
});

export const updateEnquirySchema = z.strictObject({
  status: z.enum(ENQUIRY_STATUSES).optional(),
  assignedRepresentative: z.string().optional(),
  notes: z.string().optional(),
  subject: z.string().optional(),
  message: z.string().optional(),
  timeline: z.string().optional(),
  quantity: z.number().int().positive().optional(),
  indicativePrice: z.number().nonnegative().optional(),
  machineSummary: z
    .object({
      machineTitle: z.string().optional(),
      machineCode: z.string().optional(),
      type: z.string().optional(),
      spindle: z.string().optional(),
      tooling: z.string().optional(),
      coolant: z.string().optional(),
      enclosure: z.string().optional(),
      quantity: z.number().int().positive().optional(),
      indicativePrice: z.number().nonnegative().optional(),
    })
    .optional(),
});

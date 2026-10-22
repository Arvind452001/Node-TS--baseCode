import { z } from "zod";
import { QUOTE_STATUSES } from "../models/quotation.model.js";

export const quotationQuerySchema = z.strictObject({
  status: z.enum(QUOTE_STATUSES).optional(),
  search: z.string().max(100).optional(),
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().default(20),
});

export const createQuotationSchema = z.strictObject({
  enquiryId: z.string().optional(),
  enquiryNumber: z.string().optional(),
  customerId: z.string().optional(),
  customerName: z.string().optional(),
  customerCompany: z.string().optional(),
  customerEmail: z.string().email().optional(),
  customerPhone: z.string().optional(),
  machineTitle: z.string().min(1),
  machinePrice: z.number().nonnegative(),
  optionsPrice: z.number().nonnegative().default(0),
  deliveryPrice: z.number().nonnegative().default(0),
  validity: z.string().default("30 days"),
  leadTime: z.string().default("12–16 weeks"),
  notes: z.string().optional(),
  items: z
    .array(
      z.strictObject({
        description: z.string(),
        specification: z.string().optional(),
        quantity: z.number().int().positive().default(1),
        price: z.number().nonnegative(),
      })
    )
    .optional(),
  status: z.enum(QUOTE_STATUSES).default("Ready"),
});

export const updateQuotationSchema = z.strictObject({
  machinePrice: z.number().nonnegative().optional(),
  optionsPrice: z.number().nonnegative().optional(),
  deliveryPrice: z.number().nonnegative().optional(),
  validity: z.string().optional(),
  leadTime: z.string().optional(),
  notes: z.string().optional(),
  status: z.enum(QUOTE_STATUSES).optional(),
  items: z
    .array(
      z.strictObject({
        description: z.string(),
        specification: z.string().optional(),
        quantity: z.number().int().positive().default(1),
        price: z.number().nonnegative(),
      })
    )
    .optional(),
});

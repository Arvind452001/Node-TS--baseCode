import mongoose, { Schema, type Document, type Model, type Types } from "mongoose";

export const QUOTE_STATUSES = [
  "Draft",
  "Ready",
  "Sent",
  "Accepted",
  "Expired",
  "Declined",
] as const;

export type QuoteStatus = (typeof QUOTE_STATUSES)[number];

export interface IQuoteItem {
  description: string;
  specification?: string;
  quantity: number;
  price: number;
}

export interface IQuotation extends Document {
  quoteNumber: string;
  enquiry?: Types.ObjectId;
  enquiryNumber?: string;
  customer?: Types.ObjectId;
  customerDetails: {
    name: string;
    company?: string;
    email?: string;
    phone?: string;
    location?: string;
  };
  representative?: Types.ObjectId;
  representativeDetails: {
    name: string;
    email?: string;
    phone?: string;
    territory?: string;
  };
  machineTitle: string;
  machinePrice: number;
  optionsPrice: number;
  deliveryPrice: number;
  totalAmount: number;
  currency: string;
  validity: string;
  validUntil: Date;
  leadTime: string;
  notes?: string;
  items: IQuoteItem[];
  status: QuoteStatus;
  createdAt: Date;
  updatedAt: Date;
}

const quotationSchema = new Schema<IQuotation>(
  {
    quoteNumber: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      uppercase: true,
      index: true,
    },
    enquiry: { type: Schema.Types.ObjectId, ref: "Enquiry", index: true },
    enquiryNumber: { type: String, default: "" },
    customer: { type: Schema.Types.ObjectId, ref: "User", index: true },
    customerDetails: {
      name: { type: String, required: true },
      company: { type: String, default: "" },
      email: { type: String, default: "" },
      phone: { type: String, default: "" },
      location: { type: String, default: "" },
    },
    representative: { type: Schema.Types.ObjectId, ref: "User", index: true },
    representativeDetails: {
      name: { type: String, default: "Alex Morgan" },
      email: { type: String, default: "" },
      phone: { type: String, default: "" },
      territory: { type: String, default: "Central territory" },
    },
    machineTitle: { type: String, required: true },
    machinePrice: { type: Number, required: true, default: 0 },
    optionsPrice: { type: Number, default: 0 },
    deliveryPrice: { type: Number, default: 0 },
    totalAmount: { type: Number, required: true, default: 0 },
    currency: { type: String, default: "USD" },
    validity: { type: String, default: "30 days" },
    validUntil: { type: Date },
    leadTime: { type: String, default: "12–16 weeks" },
    notes: { type: String, default: "" },
    items: [
      {
        description: { type: String, required: true },
        specification: { type: String, default: "" },
        quantity: { type: Number, default: 1 },
        price: { type: Number, default: 0 },
      },
    ],
    status: {
      type: String,
      enum: QUOTE_STATUSES,
      default: "Ready",
      index: true,
    },
  },
  { timestamps: true }
);

const Quotation: Model<IQuotation> = mongoose.model<IQuotation>("Quotation", quotationSchema);

export default Quotation;

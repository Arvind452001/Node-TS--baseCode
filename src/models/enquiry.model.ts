import mongoose, { Schema, type Document, type Model, type Types } from "mongoose";

export const ENQUIRY_STATUSES = [
  "Needs first contact",
  "Awaiting contact",
  "Requirements review",
  "Quote in progress",
  "Quote ready",
  "Closed",
] as const;

export type EnquiryStatus = (typeof ENQUIRY_STATUSES)[number];

export interface ICustomerDetails {
  firstName?: string;
  lastName?: string;
  name: string;
  email: string;
  phone?: string;
  company?: string;
  location?: string;
  country?: string;
}

export interface IMachineSummary {
  machineTitle: string;
  machineCode?: string;
  type?: string;
  spindle?: string;
  tooling?: string;
  coolant?: string;
  enclosure?: string;
  quantity?: number;
  indicativePrice?: number;
}

export interface IProjectDetails {
  timeline?: string;
  subject?: string;
  message?: string;
  notes?: string;
}

export interface IEnquiry extends Document {
  enquiryNumber: string;
  customer?: Types.ObjectId;
  customerDetails: ICustomerDetails;
  assignedRepresentative?: Types.ObjectId;
  machine?: Types.ObjectId;
  machineSummary: IMachineSummary;
  projectDetails: IProjectDetails;
  status: EnquiryStatus;
  indicativePrice: number;
  createdAt: Date;
  updatedAt: Date;
}

const enquirySchema = new Schema<IEnquiry>(
  {
    enquiryNumber: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      uppercase: true,
      index: true,
    },
    customer: { type: Schema.Types.ObjectId, ref: "User", index: true },
    customerDetails: {
      firstName: { type: String, default: "" },
      lastName: { type: String, default: "" },
      name: { type: String, required: true, trim: true },
      email: { type: String, required: true, trim: true, lowercase: true, index: true },
      phone: { type: String, default: "" },
      company: { type: String, default: "" },
      location: { type: String, default: "" },
      country: { type: String, default: "United States" },
    },
    assignedRepresentative: { type: Schema.Types.ObjectId, ref: "User", index: true },
    machine: { type: Schema.Types.ObjectId, ref: "Machine" },
    machineSummary: {
      machineTitle: { type: String, required: true },
      machineCode: { type: String, default: "" },
      type: { type: String, default: "CNC" },
      spindle: { type: String, default: "Standard" },
      tooling: { type: String, default: "Standard" },
      coolant: { type: String, default: "Standard" },
      enclosure: { type: String, default: "Standard" },
      quantity: { type: Number, default: 1 },
      indicativePrice: { type: Number, default: 0 },
    },
    projectDetails: {
      timeline: { type: String, default: "Not discussed" },
      subject: { type: String, default: "" },
      message: { type: String, default: "" },
      notes: { type: String, default: "" },
    },
    status: {
      type: String,
      enum: ENQUIRY_STATUSES,
      default: "Needs first contact",
      index: true,
    },
    indicativePrice: { type: Number, default: 0 },
  },
  { timestamps: true }
);

const Enquiry: Model<IEnquiry> = mongoose.model<IEnquiry>("Enquiry", enquirySchema);

export default Enquiry;

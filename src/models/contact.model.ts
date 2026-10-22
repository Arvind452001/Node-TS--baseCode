import mongoose, { Schema, type Document, type Model } from "mongoose";

export interface IContact extends Document {
  name: string;
  email: string;
  phone?: string;
  topic?: string;
  message: string;
  status: "new" | "read" | "resolved";
  createdAt: Date;
  updatedAt: Date;
}

const contactSchema = new Schema<IContact>(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, trim: true, lowercase: true },
    phone: { type: String, default: "" },
    topic: { type: String, default: "Machine information" },
    message: { type: String, required: true },
    status: { type: String, enum: ["new", "read", "resolved"], default: "new" },
  },
  { timestamps: true }
);

const Contact: Model<IContact> = mongoose.model<IContact>("Contact", contactSchema);

export default Contact;

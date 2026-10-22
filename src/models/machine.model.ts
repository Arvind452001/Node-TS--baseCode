import mongoose, { Schema, type Document, type Model } from "mongoose";

export interface IMachineOption {
  groupName: string;
  label: string;
  extraPrice: number;
  isDefault?: boolean;
}

export interface IMachine extends Document {
  slug: string;
  modelCode: string;
  name: string;
  title: string;
  category: "cnc turning" | "cnc milling" | "laser" | "cnc platforms";
  startingPrice: number;
  description: string;
  tagline?: string;
  imageUrl: string;
  workEnvelope?: string;
  spindleSpeed?: string;
  footprint?: string;
  control?: string;
  applicationFit?: string;
  highlights?: string[];
  options?: IMachineOption[];
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const machineSchema = new Schema<IMachine>(
  {
    slug: { type: String, required: true, unique: true, trim: true, lowercase: true },
    modelCode: { type: String, required: true, trim: true },
    name: { type: String, required: true, trim: true },
    title: { type: String, required: true, trim: true },
    category: {
      type: String,
      enum: ["cnc turning", "cnc milling", "laser", "cnc platforms"],
      required: true,
      index: true,
    },
    startingPrice: { type: Number, required: true, min: 0 },
    description: { type: String, default: "" },
    tagline: { type: String, default: "" },
    imageUrl: { type: String, required: true },
    workEnvelope: { type: String, default: "" },
    spindleSpeed: { type: String, default: "" },
    footprint: { type: String, default: "" },
    control: { type: String, default: "" },
    applicationFit: { type: String, default: "" },
    highlights: [{ type: String }],
    options: [
      {
        groupName: { type: String, required: true },
        label: { type: String, required: true },
        extraPrice: { type: Number, default: 0 },
        isDefault: { type: Boolean, default: false },
      },
    ],
    isActive: { type: Boolean, default: true, index: true },
  },
  { timestamps: true }
);

const Machine: Model<IMachine> = mongoose.model<IMachine>("Machine", machineSchema);

export default Machine;

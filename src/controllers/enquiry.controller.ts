import type { Request, Response } from "express";
import { isValidObjectId } from "mongoose";
import Enquiry, { type IEnquiry } from "../models/enquiry.model.js";
import User from "../models/user.model.js";
import type { AuthRequest } from "../middleware/auth.middleware.js";
import { AppError } from "../utils/appError.js";

// Helper to generate unique enquiry reference: NL-ENQ-XXXXX
const generateEnquiryNumber = async (): Promise<string> => {
  let unique = false;
  let code = "";
  while (!unique) {
    const randomNum = Math.floor(10000 + Math.random() * 90000);
    code = `NL-ENQ-${randomNum}`;
    const exists = await Enquiry.exists({ enquiryNumber: code });
    if (!exists) unique = true;
  }
  return code;
};

//================== getEnquiries =======================//
export const getEnquiries = async (req: Request, res: Response): Promise<void> => {
  const authUser = (req as AuthRequest).user;
  const { status, search, page = 1, limit = 20 } = req.query;

  const filter: Record<string, unknown> = {};

  if (authUser) {
    if (authUser.role === "customer") {
      filter.$or = [
        { customer: authUser._id },
        { "customerDetails.email": authUser.email.toLowerCase() },
      ];
    } else if (authUser.role === "representative") {
      // Representative can view assigned or territory enquiries
      filter.$or = [
        { assignedRepresentative: authUser._id },
        { assignedRepresentative: { $exists: false } },
        { assignedRepresentative: null },
      ];
    }
  }

  if (status) {
    filter.status = status;
  }

  if (search) {
    const escaped = String(search).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const searchFilter = [
      { enquiryNumber: { $regex: escaped, $options: "i" } },
      { "customerDetails.name": { $regex: escaped, $options: "i" } },
      { "customerDetails.company": { $regex: escaped, $options: "i" } },
      { "machineSummary.machineTitle": { $regex: escaped, $options: "i" } },
    ];
    if (filter.$or) {
      filter.$and = [{ $or: filter.$or }, { $or: searchFilter }];
      delete filter.$or;
    } else {
      filter.$or = searchFilter;
    }
  }

  const pageNum = Math.max(1, Number(page));
  const limitNum = Math.min(100, Math.max(1, Number(limit)));
  const skip = (pageNum - 1) * limitNum;

  const [enquiries, total] = await Promise.all([
    Enquiry.find(filter)
      .populate("assignedRepresentative", "name email role territory phone")
      .populate("customer", "name email company phone")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limitNum)
      .lean(),
    Enquiry.countDocuments(filter),
  ]);

  res.json({
    success: true,
    message: "Enquiries retrieved successfully",
    data: enquiries,
    pagination: {
      total,
      page: pageNum,
      limit: limitNum,
      totalPages: Math.ceil(total / limitNum),
    },
  });
};

//================== getEnquiryById =======================//
export const getEnquiryById = async (req: Request, res: Response): Promise<void> => {
  const { id } = req.params;
  const authUser = (req as AuthRequest).user;

  let enquiry: IEnquiry | null = null;
  if (isValidObjectId(id)) {
    enquiry = await Enquiry.findById(id)
      .populate("assignedRepresentative", "name email role territory phone")
      .populate("customer", "name email company phone")
      .lean();
  }
  if (!enquiry) {
    enquiry = await Enquiry.findOne({ enquiryNumber: id.toUpperCase() })
      .populate("assignedRepresentative", "name email role territory phone")
      .populate("customer", "name email company phone")
      .lean();
  }

  if (!enquiry) {
    throw new AppError(404, "Enquiry not found");
  }

  // Access check for Customer
  if (
    authUser &&
    authUser.role === "customer" &&
    enquiry.customer?.toString() !== authUser._id.toString() &&
    enquiry.customerDetails.email.toLowerCase() !== authUser.email.toLowerCase()
  ) {
    throw new AppError(403, "You do not have permission to view this enquiry");
  }

  res.json({
    success: true,
    message: "Enquiry details retrieved successfully",
    data: enquiry,
  });
};

//================== createEnquiry =======================//
export const createEnquiry = async (req: Request, res: Response): Promise<void> => {
  const authUser = (req as AuthRequest).user;
  const enquiryNumber = await generateEnquiryNumber();

  const body = req.body;

  const fullName =
    body.name?.trim() ||
    [body.firstName, body.lastName].filter(Boolean).join(" ").trim() ||
    authUser?.name ||
    "Customer";

  const email = (body.email || authUser?.email || "").trim().toLowerCase();
  if (!email) throw new AppError(400, "Customer email is required");

  // Determine assigned representative (default to first active representative if not specified)
  let repId = body.assignedRepresentative;
  if (!repId) {
    const rep = await User.findOne({ role: "representative", status: "active" }).select("_id");
    if (rep) repId = rep._id;
  }

  const indicativePrice =
    body.indicativePrice ||
    body.machineSummary?.indicativePrice ||
    (body.machineTitle?.includes("Axis 400")
      ? 50900
      : body.machineTitle?.includes("Arc 700")
      ? 78500
      : body.machineTitle?.includes("Flare 6")
      ? 108600
      : 48500);

  const enquiry = await Enquiry.create({
    enquiryNumber,
    customer: authUser?._id,
    customerDetails: {
      firstName: body.firstName || "",
      lastName: body.lastName || "",
      name: fullName,
      email,
      phone: body.phone || authUser?.phone || "",
      company: body.company || authUser?.company || "",
      location: body.location || authUser?.location || "",
      country: body.country || authUser?.region || "United States",
    },
    assignedRepresentative: repId,
    machine: isValidObjectId(body.machine) ? body.machine : undefined,
    machineSummary: {
      machineTitle: body.machineTitle || body.machine || "Axis 400 · Precision CNC lathe",
      machineCode: body.machineCode || "AX-400",
      type: body.type || "CNC TURNING",
      spindle: body.spindle || "Standard · 8,000 rpm",
      tooling: body.tooling || "10-station turret",
      coolant: body.coolant || "Standard coolant",
      enclosure: body.enclosure || "Standard safety enclosure",
      quantity: body.quantity || 1,
      indicativePrice,
    },
    projectDetails: {
      timeline: body.timeline || "Not discussed",
      subject: body.subject || `${body.machineTitle || "Machine"} Enquiry`,
      message: body.message || "",
      notes: body.notes || "",
    },
    status: body.status || "Needs first contact",
    indicativePrice,
  });

  res.status(201).json({
    success: true,
    message: "Enquiry submitted successfully",
    data: enquiry,
  });
};

//================== updateEnquiry =======================//
export const updateEnquiry = async (req: Request, res: Response): Promise<void> => {
  const { id } = req.params;
  const updateData = req.body;

  const enquiry = await Enquiry.findOneAndUpdate(
    isValidObjectId(id) ? { _id: id } : { enquiryNumber: id.toUpperCase() },
    { $set: updateData },
    { new: true, runValidators: true }
  );

  if (!enquiry) {
    throw new AppError(404, "Enquiry not found");
  }

  res.json({
    success: true,
    message: "Enquiry updated successfully",
    data: enquiry,
  });
};

//================== deleteEnquiry (Admin) =======================//
export const deleteEnquiry = async (req: Request, res: Response): Promise<void> => {
  const { id } = req.params;
  const enquiry = await Enquiry.findOneAndDelete(
    isValidObjectId(id) ? { _id: id } : { enquiryNumber: id.toUpperCase() }
  );

  if (!enquiry) {
    throw new AppError(404, "Enquiry not found");
  }

  res.json({
    success: true,
    message: "Enquiry deleted successfully",
  });
};

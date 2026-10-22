import type { Request, Response } from "express";
import { isValidObjectId } from "mongoose";
import Enquiry from "../models/enquiry.model.js";
import Quotation, { type IQuotation } from "../models/quotation.model.js";
import User from "../models/user.model.js";
import type { AuthRequest } from "../middleware/auth.middleware.js";
import { AppError } from "../utils/appError.js";

const generateQuoteNumber = async (): Promise<string> => {
  let unique = false;
  let code = "";
  const year = new Date().getFullYear();
  while (!unique) {
    const randomNum = Math.floor(1000 + Math.random() * 9000);
    code = `NL-Q-${year}-${randomNum}`;
    const exists = await Quotation.exists({ quoteNumber: code });
    if (!exists) unique = true;
  }
  return code;
};

//================== getQuotations =======================//
export const getQuotations = async (req: Request, res: Response): Promise<void> => {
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
      filter.$or = [
        { representative: authUser._id },
        { representative: { $exists: false } },
        { representative: null },
      ];
    }
  }

  if (status) {
    filter.status = status;
  }

  if (search) {
    const escaped = String(search).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const searchFilter = [
      { quoteNumber: { $regex: escaped, $options: "i" } },
      { enquiryNumber: { $regex: escaped, $options: "i" } },
      { machineTitle: { $regex: escaped, $options: "i" } },
      { "customerDetails.name": { $regex: escaped, $options: "i" } },
      { "customerDetails.company": { $regex: escaped, $options: "i" } },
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

  const [quotations, total] = await Promise.all([
    Quotation.find(filter)
      .populate("enquiry")
      .populate("customer", "name email company phone")
      .populate("representative", "name email role territory phone")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limitNum)
      .lean(),
    Quotation.countDocuments(filter),
  ]);

  res.json({
    success: true,
    message: "Quotations retrieved successfully",
    data: quotations,
    pagination: {
      total,
      page: pageNum,
      limit: limitNum,
      totalPages: Math.ceil(total / limitNum),
    },
  });
};

//================== getQuotationById =======================//
export const getQuotationById = async (req: Request, res: Response): Promise<void> => {
  const { id } = req.params;
  const authUser = (req as AuthRequest).user;

  let quote: IQuotation | null = null;
  if (isValidObjectId(id)) {
    quote = await Quotation.findById(id)
      .populate("enquiry")
      .populate("customer", "name email company phone")
      .populate("representative", "name email role territory phone")
      .lean();
  }
  if (!quote) {
    quote = await Quotation.findOne({ quoteNumber: id.toUpperCase() })
      .populate("enquiry")
      .populate("customer", "name email company phone")
      .populate("representative", "name email role territory phone")
      .lean();
  }

  if (!quote) {
    throw new AppError(404, "Quotation not found");
  }

  // Permission check for customer
  if (
    authUser &&
    authUser.role === "customer" &&
    quote.customer?.toString() !== authUser._id.toString() &&
    quote.customerDetails.email?.toLowerCase() !== authUser.email.toLowerCase()
  ) {
    throw new AppError(403, "You do not have permission to view this quotation");
  }

  res.json({
    success: true,
    message: "Quotation details retrieved successfully",
    data: quote,
  });
};

//================== createQuotation =======================//
export const createQuotation = async (req: Request, res: Response): Promise<void> => {
  const authUser = (req as AuthRequest).user;
  const quoteNumber = await generateQuoteNumber();
  const body = req.body;

  let enquiryDoc = null;
  if (body.enquiryId && isValidObjectId(body.enquiryId)) {
    enquiryDoc = await Enquiry.findById(body.enquiryId);
  } else if (body.enquiryNumber) {
    enquiryDoc = await Enquiry.findOne({ enquiryNumber: body.enquiryNumber.toUpperCase() });
  }

  let customerUser = null;
  if (body.customerId && isValidObjectId(body.customerId)) {
    customerUser = await User.findById(body.customerId);
  } else if (enquiryDoc?.customer) {
    customerUser = await User.findById(enquiryDoc.customer);
  } else if (body.customerEmail) {
    customerUser = await User.findOne({ email: body.customerEmail.toLowerCase() });
  }

  const machinePrice = Number(body.machinePrice) || 0;
  const optionsPrice = Number(body.optionsPrice) || 0;
  const deliveryPrice = Number(body.deliveryPrice) || 0;
  const totalAmount = machinePrice + optionsPrice + deliveryPrice;

  const validUntil = new Date();
  const validityDays = body.validity?.includes("45")
    ? 45
    : body.validity?.includes("60")
    ? 60
    : 30;
  validUntil.setDate(validUntil.getDate() + validityDays);

  const defaultItems = [
    {
      description: `${body.machineTitle} base machine`,
      specification: "Full enclosure · Standard tooling package · Spindle package",
      quantity: 1,
      price: machinePrice,
    },
  ];

  if (optionsPrice > 0) {
    defaultItems.push({
      description: "Options & custom package",
      specification: "Confirmed application accessories",
      quantity: 1,
      price: optionsPrice,
    });
  }

  if (deliveryPrice > 0) {
    defaultItems.push({
      description: "Delivery & commissioning",
      specification: "Site delivery and engineering setup",
      quantity: 1,
      price: deliveryPrice,
    });
  }

  const quotation = await Quotation.create({
    quoteNumber,
    enquiry: enquiryDoc?._id,
    enquiryNumber: enquiryDoc?.enquiryNumber || body.enquiryNumber || "",
    customer: customerUser?._id,
    customerDetails: {
      name:
        body.customerName ||
        customerUser?.name ||
        enquiryDoc?.customerDetails.name ||
        "Valued Customer",
      company:
        body.customerCompany ||
        customerUser?.company ||
        enquiryDoc?.customerDetails.company ||
        "",
      email:
        body.customerEmail ||
        customerUser?.email ||
        enquiryDoc?.customerDetails.email ||
        "",
      phone:
        body.customerPhone ||
        customerUser?.phone ||
        enquiryDoc?.customerDetails.phone ||
        "",
      location: customerUser?.location || enquiryDoc?.customerDetails.location || "",
    },
    representative: authUser?._id,
    representativeDetails: {
      name: authUser?.name || "Alex Morgan",
      email: authUser?.email || "alex.morgan@machinesystems.example",
      phone: authUser?.phone || "+1 (312) 555-0100",
      territory: authUser?.territory || "Central territory",
    },
    machineTitle: body.machineTitle,
    machinePrice,
    optionsPrice,
    deliveryPrice,
    totalAmount,
    currency: "USD",
    validity: body.validity || "30 days",
    validUntil,
    leadTime: body.leadTime || "12–16 weeks",
    notes: body.notes || "",
    items: body.items?.length ? body.items : defaultItems,
    status: body.status || "Ready",
  });

  // If created for an enquiry, update enquiry status to "Quote ready"
  if (enquiryDoc) {
    enquiryDoc.status = "Quote ready";
    await enquiryDoc.save();
  }

  res.status(201).json({
    success: true,
    message: "Quotation created successfully",
    data: quotation,
  });
};

//================== updateQuotation =======================//
export const updateQuotation = async (req: Request, res: Response): Promise<void> => {
  const { id } = req.params;
  const body = req.body;

  const quote = await Quotation.findOne(
    isValidObjectId(id) ? { _id: id } : { quoteNumber: id.toUpperCase() }
  );

  if (!quote) {
    throw new AppError(404, "Quotation not found");
  }

  if (body.machinePrice !== undefined) quote.machinePrice = Number(body.machinePrice);
  if (body.optionsPrice !== undefined) quote.optionsPrice = Number(body.optionsPrice);
  if (body.deliveryPrice !== undefined) quote.deliveryPrice = Number(body.deliveryPrice);

  quote.totalAmount = quote.machinePrice + quote.optionsPrice + quote.deliveryPrice;

  if (body.validity !== undefined) quote.validity = body.validity;
  if (body.leadTime !== undefined) quote.leadTime = body.leadTime;
  if (body.notes !== undefined) quote.notes = body.notes;
  if (body.status !== undefined) quote.status = body.status;
  if (body.items !== undefined) quote.items = body.items;

  await quote.save();

  res.json({
    success: true,
    message: "Quotation updated successfully",
    data: quote,
  });
};

//================== deleteQuotation (Admin) =======================//
export const deleteQuotation = async (req: Request, res: Response): Promise<void> => {
  const { id } = req.params;
  const quote = await Quotation.findOneAndDelete(
    isValidObjectId(id) ? { _id: id } : { quoteNumber: id.toUpperCase() }
  );

  if (!quote) {
    throw new AppError(404, "Quotation not found");
  }

  res.json({
    success: true,
    message: "Quotation deleted successfully",
  });
};

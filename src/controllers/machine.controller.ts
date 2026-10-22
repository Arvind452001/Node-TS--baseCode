import type { Request, Response } from "express";
import { isValidObjectId } from "mongoose";
import Machine from "../models/machine.model.js";
import { AppError } from "../utils/appError.js";

//================== getMachines =======================//
export const getMachines = async (req: Request, res: Response): Promise<void> => {
  const { category, priceRange, search, page = 1, limit = 20 } = req.query;

  const filter: Record<string, unknown> = { isActive: true };

  if (category && category !== "all") {
    filter.category = category;
  }

  if (priceRange) {
    if (priceRange === "under-75") {
      filter.startingPrice = { $lt: 75000 };
    } else if (priceRange === "75-125") {
      filter.startingPrice = { $gte: 75000, $lte: 125000 };
    } else if (priceRange === "over-125") {
      filter.startingPrice = { $gt: 125000 };
    }
  }

  if (search) {
    const escaped = String(search).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    filter.$or = [
      { name: { $regex: escaped, $options: "i" } },
      { modelCode: { $regex: escaped, $options: "i" } },
      { title: { $regex: escaped, $options: "i" } },
      { description: { $regex: escaped, $options: "i" } },
    ];
  }

  const pageNum = Math.max(1, Number(page));
  const limitNum = Math.min(100, Math.max(1, Number(limit)));
  const skip = (pageNum - 1) * limitNum;

  const [machines, total] = await Promise.all([
    Machine.find(filter).sort({ startingPrice: 1 }).skip(skip).limit(limitNum).lean(),
    Machine.countDocuments(filter),
  ]);

  res.json({
    success: true,
    message: "Machines retrieved successfully",
    data: machines,
    pagination: {
      total,
      page: pageNum,
      limit: limitNum,
      totalPages: Math.ceil(total / limitNum),
    },
  });
};

//================== getMachineByIdOrSlug =======================//
export const getMachineByIdOrSlug = async (
  req: Request,
  res: Response
): Promise<void> => {
  const { idOrSlug } = req.params;

  let machine = null;
  if (isValidObjectId(idOrSlug)) {
    machine = await Machine.findById(idOrSlug).lean();
  }
  if (!machine) {
    machine = await Machine.findOne({ slug: idOrSlug.toLowerCase() }).lean();
  }

  if (!machine) {
    throw new AppError(404, "Machine not found");
  }

  res.json({
    success: true,
    message: "Machine details retrieved successfully",
    data: machine,
  });
};

//================== createMachine (Admin) =======================//
export const createMachine = async (req: Request, res: Response): Promise<void> => {
  const existing = await Machine.findOne({ slug: req.body.slug.toLowerCase() });
  if (existing) {
    throw new AppError(409, "A machine with this slug already exists");
  }

  const machine = await Machine.create(req.body);

  res.status(201).json({
    success: true,
    message: "Machine created successfully",
    data: machine,
  });
};

//================== updateMachine (Admin) =======================//
export const updateMachine = async (req: Request, res: Response): Promise<void> => {
  const machine = await Machine.findByIdAndUpdate(
    req.params.id,
    { $set: req.body },
    { new: true, runValidators: true }
  );

  if (!machine) {
    throw new AppError(404, "Machine not found");
  }

  res.json({
    success: true,
    message: "Machine updated successfully",
    data: machine,
  });
};

//================== deleteMachine (Admin) =======================//
export const deleteMachine = async (req: Request, res: Response): Promise<void> => {
  const machine = await Machine.findByIdAndDelete(req.params.id);

  if (!machine) {
    throw new AppError(404, "Machine not found");
  }

  res.json({
    success: true,
    message: "Machine deleted successfully",
  });
};

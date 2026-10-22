import type { Request, Response } from "express";
import Contact from "../models/contact.model.js";
import { AppError } from "../utils/appError.js";

export const submitContact = async (req: Request, res: Response): Promise<void> => {
  const contact = await Contact.create(req.body);
  res.status(201).json({
    success: true,
    message: "Thank you for contacting us. Your message has been received.",
    data: contact,
  });
};

export const getContacts = async (req: Request, res: Response): Promise<void> => {
  const contacts = await Contact.find().sort({ createdAt: -1 }).lean();
  res.json({
    success: true,
    message: "Contact messages retrieved successfully",
    data: contacts,
  });
};

export const updateContactStatus = async (req: Request, res: Response): Promise<void> => {
  const { id } = req.params;
  const { status } = req.body;
  if (!["new", "read", "resolved"].includes(status)) {
    throw new AppError(400, "Invalid status");
  }

  const contact = await Contact.findByIdAndUpdate(
    id,
    { status },
    { new: true }
  );

  if (!contact) {
    throw new AppError(404, "Contact message not found");
  }

  res.json({
    success: true,
    message: "Contact message status updated",
    data: contact,
  });
};

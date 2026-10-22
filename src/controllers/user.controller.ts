import type { Request, Response } from "express";
import User from "../models/user.model.js";
import type { AuthRequest } from "../middleware/auth.middleware.js";
import { AppError } from "../utils/appError.js";
import { toPublicUser } from "../utils/publicUser.js";

//================== getAllUsers =======================//
export const getAllUsers = async (
  req: Request,
  res: Response,
): Promise<void> => {
  const authReq = req as AuthRequest;
  const users = await User.find({
    _id: { $ne: authReq.user._id },
    status: "active",
  })
    .select("name email profilePic role emailVerified")
    .lean();
  res.json({
    success: true,
    data: users.map(toPublicUser),
    message: "Users retrieved successfully",
  });
};

//================== getMe =======================//
export const getMe = async (req: Request, res: Response): Promise<void> => {
  res.json({
    success: true,
    data: toPublicUser((req as AuthRequest).user),
    message: "User retrieved successfully",
  });
};

//================== searchUsers =======================//
export const searchUsers = async (
  req: Request,
  res: Response,
): Promise<void> => {
  const authReq = req as AuthRequest;
  const keyword = String(req.query.keyword ?? "");
  const escaped = keyword.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const filter = escaped
    ? {
        $or: [
          { name: { $regex: escaped, $options: "i" } },
          { email: { $regex: escaped, $options: "i" } },
          { company: { $regex: escaped, $options: "i" } },
        ],
      }
    : {};
  const users = await User.find({
    ...filter,
    _id: { $ne: authReq.user._id },
    status: "active",
  })
    .select("name email profilePic role company phone location region territory")
    .lean();

  res.json({
    success: true,
    message: "Users retrieved successfully",
    data: users.map(toPublicUser),
  });
};

//================== getUserById =======================//
export const getUserById = async (
  req: Request,
  res: Response,
): Promise<void> => {
  const user = await User.findById(req.params.id)
    .select("-password")
    .lean();
  if (!user) throw new AppError(404, "User not found");

  res.json({
    success: true,
    message: "User retrieved successfully",
    data: toPublicUser(user),
  });
};

//================== updateProfile =======================//
export const updateProfile = async (
  req: Request,
  res: Response,
): Promise<void> => {
  const user = await User.findByIdAndUpdate(
    (req as AuthRequest).user._id,
    { $set: req.body },
    { new: true, runValidators: true },
  );
  if (!user) throw new AppError(404, "User not found");
  res.json({
    success: true,
    message: "Profile updated successfully",
    data: toPublicUser(user),
  });
};

//================== updateUserRole =======================//
export const updateUserRole = async (
  req: Request,
  res: Response,
): Promise<void> => {
  const { role } = req.body;
  if (!role || !["customer", "representative", "admin"].includes(role)) {
    throw new AppError(400, "Valid role is required (customer, representative, admin)");
  }
  const user = await User.findByIdAndUpdate(
    req.params.id,
    { role },
    { new: true, runValidators: true },
  );
  if (!user) throw new AppError(404, "User not found");
  res.json({
    success: true,
    message: "User role updated successfully",
    data: toPublicUser(user),
  });
};

//================== updateUserStatus =======================//
export const updateUserStatus = async (
  req: Request,
  res: Response,
): Promise<void> => {
  const { status } = req.body;
  if (!status || !["active", "disabled"].includes(status)) {
    throw new AppError(400, "Valid status is required (active, disabled)");
  }
  const user = await User.findByIdAndUpdate(
    req.params.id,
    { status },
    { new: true, runValidators: true },
  );
  if (!user) throw new AppError(404, "User not found");
  res.json({
    success: true,
    message: "User status updated successfully",
    data: toPublicUser(user),
  });
};

//================== deleteUser =======================//
export const deleteUser = async (
  req: Request,
  res: Response,
): Promise<void> => {
  const user = await User.findByIdAndDelete(req.params.id);
  if (!user) throw new AppError(404, "User not found");
  res.json({
    success: true,
    message: "User deleted successfully",
  });
};

export const updateProfileImage = async (
  req: Request,
  res: Response,
): Promise<void> => {
  if (!req.file) throw new AppError(400, "Profile image is required");
  const user = await User.findByIdAndUpdate(
    (req as AuthRequest).user._id,
    { profilePic: `/uploads/profiles/${req.file.filename}` },
    { new: true, runValidators: true },
  );
  if (!user) throw new AppError(404, "User not found");
  res.json({
    success: true,
    message: "Profile image updated successfully",
    data: toPublicUser(user),
  });
};

import type { Response } from "express";
import User from "../models/user.model.js";
import type { AuthRequest } from "../middleware/auth.middleware.js";

//================== getAllUsers =======================//
export const getAllUsers = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const users = await User.find({ _id: { $ne: req.user._id } }).select("-password");
    res.json({ success: true, data: users, message: "Users retrieved successfully" });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

//================== getMe =======================//
export const getMe = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const user = await User.findById(req.user._id).select("-password");
    if (user) {
      res.json({ success: true, data: user, message: "User retrieved successfully" });
    } else {
      res.status(404).json({ success: false, message: "User not found" });
    }
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

//================== searchUsers =======================//
export const searchUsers = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const keywordStr = req.query.keyword as string;
    const keyword = keywordStr
      ? {
          $or: [
            { name: { $regex: keywordStr, $options: "i" } },
            { email: { $regex: keywordStr, $options: "i" } },
          ],
        }
      : {};

    const users = await User.find(keyword)
      .find({ _id: { $ne: req.user._id } })
      .select("-password");
res.json({
  success: true,
  message: "Users retrieved successfully",
  data: users,
});
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

//================== updateProfile =======================//
export const updateProfile = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const user = await User.findById(req.user._id);

    if (user) {
      user.name = req.body.name || user.name;
      user.profilePic = req.body.profilePic || user.profilePic;

      if (req.body.password) {
        user.password = req.body.password;
      }

      const updatedUser = await user.save();

      res.json({
        _id: updatedUser._id,
        name: updatedUser.name,
        email: updatedUser.email,
        profilePic: updatedUser.profilePic,
      });
    } else {
      res.status(404).json({ message: "User not found" });
    }
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

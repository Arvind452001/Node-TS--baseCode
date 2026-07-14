import type { Request, Response } from "express";
import User from "../models/user.model.js";
import generateToken from "../utils/generateToken.js";

export const registerUser = async (req: Request, res: Response): Promise<void> => {
  try {
    const { name, email, password, profilePic } = req.body;

    if (!name || !email || !password) {
      res.status(400).json({ message: "Please enter all fields" });
      return;
    }

    const userExists = await User.findOne({ email });

    if (userExists) {
      res.status(400).json({ message: "User already exists" });
      return;
    }

    const user = await User.create({
      name,
      email,
      password,
      profilePic,
    });

    if (user) {
      res.status(201).json({
        _id: user._id,
        name: user.name,
        email: user.email,
        profilePic: user.profilePic,
        token: generateToken(user._id.toString()),
      });
    } else {
      res.status(400).json({ message: "Failed to create the user" });
    }
  } catch (error: any) {
    res.status(500).json({ success: false,   message: error.message });
  }
};

export const loginUser = async (req: Request, res: Response): Promise<void> => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email });

    if (user && (await (user as any).matchPassword(password))) {
      res.json({
        _id: user._id,
        name: user.name,
        email: user.email,
        profilePic: user.profilePic,
        token: generateToken(user._id.toString()),
      });
    } else {
      res.status(401).json({ message: "Invalid Email or Password" });
    }
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

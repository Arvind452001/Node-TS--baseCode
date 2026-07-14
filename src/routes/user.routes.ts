import express from "express";
import {
  getAllUsers,
  getMe,
  searchUsers,
  updateProfile,
} from "../controllers/user.controller.js";
import { protect } from "../middleware/auth.middleware.js";

const router = express.Router();

router.get("/all", protect, getAllUsers);
router.get("/me", protect, getMe);
router.get("/search", protect, searchUsers);
router.put("/profile-update", protect, updateProfile);

export default router;

import express from "express";
import {
  getContacts,
  submitContact,
  updateContactStatus,
} from "../controllers/contact.controller.js";
import { authenticate, authorize } from "../middleware/auth.middleware.js";
import { validate } from "../middleware/validate.middleware.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { contactSchema } from "../validators/contact.validator.js";

const router = express.Router();

router.post("/", validate({ body: contactSchema }), asyncHandler(submitContact));
router.get("/", authenticate, authorize("representative", "admin"), asyncHandler(getContacts));
router.put("/:id/status", authenticate, authorize("representative", "admin"), asyncHandler(updateContactStatus));

export default router;

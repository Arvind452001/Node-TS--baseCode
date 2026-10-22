import express from "express";
import {
  createEnquiry,
  deleteEnquiry,
  getEnquiries,
  getEnquiryById,
  updateEnquiry,
} from "../controllers/enquiry.controller.js";
import { authenticate, authorize } from "../middleware/auth.middleware.js";
import { validate } from "../middleware/validate.middleware.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import {
  createEnquirySchema,
  enquiryQuerySchema,
  updateEnquirySchema,
} from "../validators/enquiry.validator.js";

const router = express.Router();

// Allow optional auth on list & create so guest submissions work, while logged in users are automatically linked
router.get(
  "/",
  authenticate,
  validate({ query: enquiryQuerySchema }),
  asyncHandler(getEnquiries)
);
router.get("/:id", authenticate, asyncHandler(getEnquiryById));
router.post(
  "/",
  validate({ body: createEnquirySchema }),
  async (req, res, next) => {
    // Attempt authentication if header present, but don't fail if absent
    if (req.get("authorization")) {
      return authenticate(req, res, (err) => {
        if (err) return next(err);
        return asyncHandler(createEnquiry)(req, res, next);
      });
    }
    return asyncHandler(createEnquiry)(req, res, next);
  }
);
router.put(
  "/:id",
  authenticate,
  authorize("representative", "admin"),
  validate({ body: updateEnquirySchema }),
  asyncHandler(updateEnquiry)
);
router.delete(
  "/:id",
  authenticate,
  authorize("admin"),
  asyncHandler(deleteEnquiry)
);

export default router;

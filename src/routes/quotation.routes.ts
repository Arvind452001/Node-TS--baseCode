import express from "express";
import {
  createQuotation,
  deleteQuotation,
  getQuotationById,
  getQuotations,
  updateQuotation,
} from "../controllers/quotation.controller.js";
import { authenticate, authorize } from "../middleware/auth.middleware.js";
import { validate } from "../middleware/validate.middleware.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import {
  createQuotationSchema,
  quotationQuerySchema,
  updateQuotationSchema,
} from "../validators/quotation.validator.js";

const router = express.Router();

router.get(
  "/",
  authenticate,
  validate({ query: quotationQuerySchema }),
  asyncHandler(getQuotations)
);
router.get("/:id", authenticate, asyncHandler(getQuotationById));
router.post(
  "/",
  authenticate,
  authorize("representative", "admin"),
  validate({ body: createQuotationSchema }),
  asyncHandler(createQuotation)
);
router.put(
  "/:id",
  authenticate,
  authorize("representative", "admin"),
  validate({ body: updateQuotationSchema }),
  asyncHandler(updateQuotation)
);
router.delete(
  "/:id",
  authenticate,
  authorize("admin"),
  asyncHandler(deleteQuotation)
);

export default router;

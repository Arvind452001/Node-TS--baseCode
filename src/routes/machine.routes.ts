import express from "express";
import {
  createMachine,
  deleteMachine,
  getMachineByIdOrSlug,
  getMachines,
  updateMachine,
} from "../controllers/machine.controller.js";
import { authenticate, authorize } from "../middleware/auth.middleware.js";
import { validate } from "../middleware/validate.middleware.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import {
  createMachineSchema,
  machineQuerySchema,
  updateMachineSchema,
} from "../validators/machine.validator.js";

const router = express.Router();

router.get("/", validate({ query: machineQuerySchema }), asyncHandler(getMachines));
router.get("/:idOrSlug", asyncHandler(getMachineByIdOrSlug));

// Admin routes
router.post(
  "/",
  authenticate,
  authorize("admin"),
  validate({ body: createMachineSchema }),
  asyncHandler(createMachine)
);
router.put(
  "/:id",
  authenticate,
  authorize("admin"),
  validate({ body: updateMachineSchema }),
  asyncHandler(updateMachine)
);
router.delete("/:id", authenticate, authorize("admin"), asyncHandler(deleteMachine));

export default router;

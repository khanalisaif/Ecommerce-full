import express from "express";
import {
  getAllFeedbacksAdmin,
  createFeedback,
  updateFeedback,
  deleteFeedback,
} from "../../controllers/admin/feedback.controller.js";
import { protectAdmin } from "../../middleware/adminAuth.js";

const router = express.Router();

router.use(protectAdmin);

router.get("/", getAllFeedbacksAdmin);
router.post("/", createFeedback);
router.put("/:id", updateFeedback);
router.delete("/:id", deleteFeedback);

export default router;

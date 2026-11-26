import express from "express";
import { getPublicFeedbacks } from "../../controllers/admin/feedback.controller.js";

const router = express.Router();

router.get("/", getPublicFeedbacks);

export default router;

import { Router } from "express";
import {
  applyToOpportunity,
  getMyApplications,
  getApplicationById,
  getApplicationsForOpportunity,
  updateApplicationDecision,
} from "../controllers/applicationController";
import { protect } from "../middleware/auth";

const router = Router();

// Static routes first to avoid conflict with /:id
router.get("/mine", protect, getMyApplications);
router.post("/opportunities/:opportunityId/apply", protect, applyToOpportunity);
router.get("/opportunities/:opportunityId/applications", protect, getApplicationsForOpportunity);
router.get("/:id", protect, getApplicationById);
router.patch("/:id/decision", protect, updateApplicationDecision);

export default router;

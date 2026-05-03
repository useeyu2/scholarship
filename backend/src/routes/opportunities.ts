import { Router } from "express";
import {
  listOpportunities,
  getOpportunity,
  createOpportunity,
  updateOpportunity,
  publishOpportunity,
  deleteOpportunity,
  getMyOpportunities,
  listAdminOpportunities,
} from "../controllers/opportunityController";
import { protect, requireRole } from "../middleware/auth";

const router = Router();

router.get("/", listOpportunities);
router.get("/admin/review", protect, requireRole("admin"), listAdminOpportunities);
router.get("/mine", protect, requireRole("institution", "organization", "admin"), getMyOpportunities);
router.get("/:id", getOpportunity);
router.post("/", protect, requireRole("institution", "organization", "admin"), createOpportunity);
router.put("/:id", protect, updateOpportunity);
router.patch("/:id/publish", protect, publishOpportunity);
router.delete("/:id", protect, deleteOpportunity);

export default router;

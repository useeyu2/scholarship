import { Router } from "express";
import { addBookmark, removeBookmark, getMyBookmarks, checkBookmark } from "../controllers/bookmarkController";
import { protect } from "../middleware/auth";

const router = Router();

router.get("/", protect, getMyBookmarks);
router.post("/:opportunityId", protect, addBookmark);
router.delete("/:opportunityId", protect, removeBookmark);
router.get("/:opportunityId/status", protect, checkBookmark);

export default router;

import { Router } from "express";
import multer from "multer";
import { protect } from "../middleware/auth";
import { uploadDocument } from "../controllers/uploadController";

const router = Router();

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 8 * 1024 * 1024,
  },
});

router.post("/", protect, upload.single("file"), uploadDocument);

export default router;

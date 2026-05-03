import { Router } from "express";
import { loginUser, registerUser, getMe, updateProfile } from "../controllers/authController";
import { protect } from "../middleware/auth";

const router = Router();

router.post("/register", registerUser);
router.post("/login", loginUser);
router.get("/me", protect, getMe);
router.put("/me", protect, updateProfile);

export default router;

import express from "express";
import authenticateToken from "../middleware/auth.js";
import { getProfile, updateProfile } from "../controllers/profile.controller.js";
import upload from "../config/multer.js";

const router = express.Router();

router.get("/", authenticateToken, getProfile);
router.put("/", authenticateToken, upload.single("profilePic"), updateProfile);

export default router;

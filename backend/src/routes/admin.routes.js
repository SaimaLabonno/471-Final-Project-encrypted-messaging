import express from "express";
import authenticateToken from "../middleware/auth.js";
import upload from "../config/multer.js";
import { updateUser } from "../controllers/admin.controller.js";

const router = express.Router();

// Update user by admin
router.put("/users/:userId", authenticateToken, upload.single("profilePic"), updateUser);

export default router;

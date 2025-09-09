import prisma from "../config/db.js";
import fs from "fs";
import path from "path";

export const updateUser = async (req, res) => {
  if (req.user.role !== "ADMIN") {
    return res.status(403).json({ message: "Admin access required" });
  }

  const { username, email, role, isBlocked, forcedPasswordReset } = req.body;
  const updateData = {};

  if (username && username.trim() !== "") updateData.username = username;
  if (email) updateData.email = email;
  if (role) updateData.role = role;

  if (typeof isBlocked === "boolean" || isBlocked === "true" || isBlocked === "false") {
    updateData.isBlocked = isBlocked === "true" || isBlocked === true;
  }

  if (typeof forcedPasswordReset === "boolean" || forcedPasswordReset === "true" || forcedPasswordReset === "false") {
    updateData.forcedPasswordReset = forcedPasswordReset === "true" || forcedPasswordReset === true;
  }

  if (req.file) {
    const dir = path.join(process.cwd(), "uploads");
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    updateData.profilePic = `/uploads/${req.file.filename}`;
  }

  try {
    const user = await prisma.user.update({
      where: { id: req.params.userId },
      data: updateData,
    });
    res.json({ message: "User updated successfully", user });
  } catch (e) {
    if (e.code === "P2002") {
      return res.status(400).json({ message: "Username or email already exists" });
    }
    res.status(500).json({ message: "Server error", error: e.message });
  }
};

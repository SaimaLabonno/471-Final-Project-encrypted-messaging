import prisma from "../config/db.js";
import bcrypt from "bcryptjs";

export const getProfile = async (req, res) => {
  try {
    const user = await prisma.user.findUnique({ where: { id: req.user.id } });
    if (!user) return res.status(404).json({ message: "User not found" });
    res.json(user);
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
};

export const updateProfile = async (req, res) => {
  const { username, email, password } = req.body;
  const updateData = {};
  if (username) updateData.username = username;
  if (email) updateData.email = email;
  if (password) updateData.password = bcrypt.hashSync(password, 8);
  if (req.file) updateData.profilePic = `/uploads/${req.file.filename}`;

  try {
    const user = await prisma.user.update({ where: { id: req.user.id }, data: updateData });
    res.json({ message: "Profile updated", user });
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
};

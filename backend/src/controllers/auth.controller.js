import prisma from "../config/db.js";
import bcrypt from "bcryptjs";
import { generateToken } from "../config/jwt.js";

export const register = async (req, res) => {
  const { username, email, password } = req.body;
  try {
    const exist = await prisma.user.findUnique({ where: { email } });
    if (exist) return res.status(409).json({ message: "Email already exists" });

    const hashed = bcrypt.hashSync(password, 8);
    const user = await prisma.user.create({
      data: { username, email, password: hashed, role: "USER" },
    });
    res.status(201).json({ message: "User registered", user });
  } catch (e) {
    res.status(500).json({ message: "Server error", error: e.message });
  }
};

export const login = async (req, res) => {
     console.log('Login request body:', req.body);
  const { email, password } = req.body;
  try {
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user || !bcrypt.compareSync(password, user.password))
      return res.status(401).json({ message: "Invalid credentials" });

    if (user.isBlocked) return res.status(403).json({ message: "Account blocked" });

    const token = generateToken({ id: user.id, role: user.role });
    res.json({ token, user });
  } catch (e) {
    res.status(500).json({ message: "Server error", error: e.message });
  }
};

import jwt from "jsonwebtoken";
import { JWT_SECRET } from "../config/jwt.js";

const authenticateToken = (req, res, next) => {
  try {
    const token = req.headers.authorization?.split(" ")[1];
    if (!token) return res.status(401).json({ message: "Unauthorized" });

    const payload = jwt.verify(token, JWT_SECRET);
    req.user = payload;
    next();
  } catch {
    res.status(401).json({ message: "Unauthorized" });
  }
};

export default authenticateToken;

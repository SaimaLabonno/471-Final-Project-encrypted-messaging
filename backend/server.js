
import express from "express";
import http from "http";
import { Server } from "socket.io";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import cors from "cors";
import { PrismaClient } from "@prisma/client";
import multer from "multer";
import path from "path";
import fs from "fs";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: "http://localhost:3000", methods: ["GET", "POST"] },
});

const prisma = new PrismaClient();
const JWT_SECRET = process.env.JWT_SECRET || "secret";

// ===== Middleware =====
app.use(cors());
app.use(express.json());
app.use("/uploads", express.static(path.join(process.cwd(), "uploads")));

// Multer setup (profile pictures)
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const dir = path.join(process.cwd(), "uploads");
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    cb(null, dir);
  },
  filename: (req, file, cb) =>
    cb(null, `${Date.now()}-${file.fieldname}${path.extname(file.originalname)}`),
});
const upload = multer({ storage });

// ===== Auth Middleware =====
const authenticateToken = async (req, res, next) => {
  try {
    const authHeader = req.headers["authorization"];
    const token = authHeader && authHeader.split(" ")[1];
    if (!token) return res.status(401).json({ message: "Unauthorized" });


    const payload = jwt.verify(token, JWT_SECRET);
    req.user = payload;
    next();
  } catch (error) {
    res.status(401).json({ message: "Unauthorized" });
  }
};

// ===== Routes =====

// Register
app.post("/auth/register", async (req, res) => {
  const { username, email, password } = req.body;
  try {
    const exist = await prisma.user.findUnique({ where: { email } });
    if (exist) return res.status(409).json({ message: "Email already exists" });

    const hashed = bcrypt.hashSync(password, 8);
    const user = await prisma.user.create({
      data: {
        username,
        email,
        password: hashed,
        role: "USER",
        isBlocked: false,
        forcedPasswordReset: false,
      },
    });
    res.status(201).json({ message: "User registered", user });
  } catch (e) {
    res.status(500).json({ message: "Server error", error: e.message });
  }
});

// Login
app.post("/auth/login", async (req, res) => {
  const { email, password } = req.body;
  try {
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user || !bcrypt.compareSync(password, user.password))
      return res.status(401).json({ message: "Invalid credentials" });
    if (user.isBlocked) return res.status(403).json({ message: "Account is blocked" });

    const token = jwt.sign({ id: user.id, role: user.role }, JWT_SECRET);
    res.json({
      token,
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        role: user.role,
        profilePic: user.profilePic || null,
      },
    });
  } catch (e) {
    res.status(500).json({ message: "Server error", error: e.message });
  }
});

// Get profile
app.get("/profile", authenticateToken, async (req, res) => {
  try {
    const user = await prisma.user.findUnique({ where: { id: req.user.id } });
    if (!user) return res.status(404).json({ message: "User not found" });
    res.json(user);
  } catch (e) {
    res.status(500).json({ message: "Server error", error: e.message });
  }
});

// Update profile
app.put("/profile", authenticateToken, upload.single("profilePic"), async (req, res) => {
  const { username, email, password } = req.body;
  const updateData = {};
  if (username) updateData.username = username;
  if (email) updateData.email = email;
  if (password) updateData.password = bcrypt.hashSync(password, 8);
  if (req.file) updateData.profilePic = `/uploads/${req.file.filename}`;

  try {
    const user = await prisma.user.update({
      where: { id: req.user.id },
      data: updateData,
    });
    res.json({ message: "Profile updated successfully", user });
  } catch (e) {
    res.status(500).json({ message: "Server error", error: e.message });
  }
});

// Admin routes
app.get('/admin/users', authenticateToken, async (req, res) => {
  if (req.user.role !== 'ADMIN') return res.status(403).json({ message: 'Admin access required' });
  try {
    const users = await prisma.user.findMany({ 
      select: { id:true, username:true, email:true, role:true, isBlocked:true, forcedPasswordReset:true, profilePic:true }
    });
    res.json(users);
  } catch (e) {
    res.status(500).json({ message: 'Server error', error: e.message });
  }
});


app.put('/admin/users/:userId', authenticateToken, upload.single('profilePic'), async (req, res) => {
  if (req.user.role !== 'ADMIN') {
    return res.status(403).json({ message: 'Admin access required' });
  }

  const { username, email, role, isBlocked, forcedPasswordReset } = req.body;
  const updateData = {};
console.log(req.body);
  console.log(username, email, role, isBlocked, forcedPasswordReset); 
  
    if (username && username.trim() !== "") updateData.username = username;
  if (email) updateData.email = email;
  if (role) updateData.role = role;

  if (typeof isBlocked === 'boolean' || isBlocked === 'true' || isBlocked === 'false') {
    updateData.isBlocked = isBlocked === 'true' || isBlocked === true;
  }

  if (typeof forcedPasswordReset === 'boolean' || forcedPasswordReset === 'true' || forcedPasswordReset === 'false') {
    updateData.forcedPasswordReset = forcedPasswordReset === 'true' || forcedPasswordReset === true;
  }

  if (req.file) {
    
    const dir = path.join(process.cwd(), 'uploads');
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    updateData.profilePic = `/uploads/${req.file.filename}`;
  }

  try {
    const user = await prisma.user.update({
      where: { id: req.params.userId }, 
      data: updateData
    });
    res.json({ message: 'User updated successfully', user });
  } catch (e) {
    if (e.code === 'P2002') {
      
      return res.status(400).json({ message: 'Username or email already exists' });
    }
    res.status(500).json({ message: 'Server error', error: e.message });
  }
});



// Get all users
app.get("/api/users", authenticateToken, async (req, res) => {
  try {
    const users = await prisma.user.findMany({
      select: { id: true, username: true , profilePic: true},
      where: { id: { not: req.user.id } }, 
    });
   
    res.json(users);
  } catch (e) {
    res.status(500).json({ message: "Server error", error: e.message });
  }
});

app.get("/api/messages/:receiverId", authenticateToken, async (req, res) => {
  try {
    const receiverId = req.params.receiverId; 

    const messages = await prisma.message.findMany({
      where: {
        OR: [
          { senderId: req.user.id, receiverId: receiverId },
          { senderId: receiverId, receiverId: req.user.id },
        ],
      },
       orderBy: { timestamp: "desc" }, 
    });
  
    res.json(messages);
  } catch (e) {
    console.error("Error fetching messages:", e);
    res.status(500).json({ message: "Server error", error: e.message });
  }
});

// Send message via socket
io.on("connection", (socket) => {
  console.log("Client connected");

  socket.on("sendMessage", async ({ senderId, receiverId, content , isRead = false}) => {
    try {
      const message = await prisma.message.create({
        data: { senderId, receiverId, content, isRead},
      });
      
      io.to(receiverId.toString()).emit("newMessage", message);
      io.to(senderId.toString()).emit("newMessage", message);
    } 
    
    
    catch (e) {
  console.error("sendMessage:", e);
   socket.emit("errorMessage", { message: "Server error", error: e.message });
  
}
  });
  socket.on("join", (userId) => {
    socket.join(userId.toString());
  });

  socket.on("disconnect", () => console.log("Client disconnected"));
});




app.get("/api/notifications", authenticateToken, async (req, res) => {
  try {
    const userId = req.user.id;

    const unreadMessages = await prisma.message.findMany({
      where: { receiverId: userId, isRead: false },
      orderBy: { timestamp: "desc" },
      include: { sender: { select: { username: true, profilePic: true } } },
    });

    console.log("Unread messages:", unreadMessages.length); 

    res.json({
      success: true,
      count: unreadMessages.length,
      data: unreadMessages.map((m) => ({
        id: m.id,
        text: m.content,
        createdAt: m.timestamp,
        senderUsername: m.sender.username,
        senderProfilePic: m.sender.profilePic,
      })),
    });
  } catch (e) {
    console.error("Notification error:", e);
    res.status(500).json({ success: false, message: e.message });
  }
});




const PORT = process.env.PORT || 5000;
server.listen(PORT, () => console.log(`Server running on port ${PORT}`));

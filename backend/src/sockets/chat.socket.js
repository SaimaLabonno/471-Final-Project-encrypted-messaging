// src/sockets/chat.socket.js
import prisma from "../config/db.js";

export default (io) => {
  io.on("connection", (socket) => {
    console.log("New client connected");

    socket.on("join", (userId) => socket.join(userId));

    socket.on("sendMessage", async ({ senderId, receiverId, content }) => {
      try {
        const message = await prisma.message.create({
          data: { senderId, receiverId, content },
        });
        io.to(receiverId).emit("newMessage", message);
        io.to(senderId).emit("newMessage", message);
      } catch (e) {
        console.error("Message error:", e);
      }
    });

    socket.on("disconnect", () => console.log("Client disconnected"));
  });
};

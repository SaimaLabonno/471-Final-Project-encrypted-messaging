// import http from "http";
// import { Server } from "socket.io";
// import dotenv from "dotenv";

// import app from "./app.js";           // Express app
// import chatSocket from "./sockets/chat.socket.js"; // Socket logic

// dotenv.config();

// const PORT = process.env.PORT || 5000;

// // HTTP server তৈরি
// const server = http.createServer(app);

// // Socket.io attach করা
// const io = new Server(server, {
//   cors: { origin: "http://localhost:3000", methods: ["GET", "POST"] },
// });

// // Socket logic initialize
// chatSocket(io);

// // Server run
// server.listen(PORT, () => {
//   console.log(`Server running on port ${PORT}`);
// });

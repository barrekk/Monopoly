const express = require("express");
const http = require("http");
const cors = require("cors");
require("dotenv").config();

const connectDB = require("./config/database");
const initializeSocket = require("./sockets");
const roomRoutes = require("./modules/rooms/room.routes");

const app = express();
const server = http.createServer(app);

initializeSocket(server);

// Middlewares
app.use(cors());
app.use(express.json());

// API Routes
app.use("/api/rooms", roomRoutes);

// Test Route
app.get("/", (req, res) => {
  res.json({
    message: "Welcome to Monopoly API!",
    status: "Server is running",
  });
});

// Server Configuration
const PORT = process.env.PORT || 5000;

// Start Server
const startServer = async () => {
  try {
    await connectDB();

    server.listen(PORT, () => {
      console.log(`Monopoly server running on port ${PORT}`);
    });
  } catch (error) {
    console.error("Failed to start server:", error.message);
    process.exit(1);
  }
};

startServer();

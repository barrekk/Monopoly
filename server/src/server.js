const express = require("express");
const http = require("http");
const cors = require("cors");
require("dotenv").config();

const connectDB = require("./config/database");
const initializeSocket = require("./sockets");
const roomRoutes = require("./modules/rooms/room.routes");
const rateLimit = require("./middlewares/rateLimit");

const app = express();
const server = http.createServer(app);

// Comma-separated list of allowed front-end origins.
const corsOrigins = (process.env.CLIENT_URL || "http://localhost:5173")
  .split(",")
  .map((origin) => origin.trim());

app.set("io", initializeSocket(server, corsOrigins));

// Middlewares
app.use(cors({ origin: corsOrigins }));
app.use(express.json());

// API Routes
app.use("/api/rooms", rateLimit({ windowMs: 60_000, max: 30 }), roomRoutes);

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

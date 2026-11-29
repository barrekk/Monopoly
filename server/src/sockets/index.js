const { Server } = require("socket.io");

const initializeSocket = (httpServer) => {
  const io = new Server(httpServer, {
    cors: {
      origin: "*",
      methods: ["GET", "POST"],
    },
  });

  io.on("connection", (socket) => {
    console.log(`Player connected: ${socket.id}`);

    socket.on("disconnect", () => {
      console.log(`Player disconnected: ${socket.id}`);
    });
  });

  return io;
};

module.exports = initializeSocket;

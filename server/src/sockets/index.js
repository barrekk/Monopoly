const { Server } = require("socket.io");
const {
  reconnectPlayer,
  setPlayerDisconnected,
  getRoomState,
  startRoom,
} = require("../modules/rooms/room.service");

const initializeSocket = (httpServer) => {
  const io = new Server(httpServer, {
    cors: { origin: "*", methods: ["GET", "POST"] },
  });
  const activePlayers = new Map();

  io.use(async (socket, next) => {
    try {
      const { roomCode, playerId, reconnectToken } = socket.handshake.auth || {};
      if (!roomCode || !playerId || !reconnectToken) {
        const error = new Error("Player authentication is required.");
        error.data = { code: "AUTH_REQUIRED" };
        return next(error);
      }
      const result = await reconnectPlayer({ roomCode, playerId, reconnectToken });
      socket.data.roomCode = result.room.roomCode;
      socket.data.playerId = result.playerId;
      next();
    } catch (error) {
      const authError = new Error(error.message || "Player authentication failed.");
      authError.data = { code: "AUTH_FAILED" };
      next(authError);
    }
  });

  io.on("connection", async (socket) => {
    const { roomCode, playerId } = socket.data;
    const playerKey = `${roomCode}:${playerId}`;
    const previousSocketId = activePlayers.get(playerKey);
    activePlayers.set(playerKey, socket.id);
    await socket.join(roomCode);

    if (previousSocketId && previousSocketId !== socket.id) {
      io.sockets.sockets.get(previousSocketId)?.disconnect(true);
    }

    const room = await getRoomState(roomCode);
    if (room) io.to(roomCode).emit("room:state", room);
    console.log(`Player ${playerId} connected to room ${roomCode}`);

    socket.on("room:start", async (acknowledge) => {
      try {
        const startedRoom = await startRoom({ roomCode, playerId });
        io.to(roomCode).emit("room:state", startedRoom);
        if (typeof acknowledge === "function") acknowledge({ success: true });
      } catch (error) {
        if (typeof acknowledge === "function") {
          acknowledge({ success: false, message: error.message || "Could not start the game." });
        }
      }
    });

    socket.on("disconnect", async () => {
      if (activePlayers.get(playerKey) !== socket.id) return;
      activePlayers.delete(playerKey);
      try {
        await setPlayerDisconnected({ roomCode, playerId });
        const updatedRoom = await getRoomState(roomCode);
        if (updatedRoom) io.to(roomCode).emit("room:state", updatedRoom);
        console.log(`Player ${playerId} disconnected from room ${roomCode}`);
      } catch (error) {
        console.error("Failed to update player connection status:", error.message);
      }
    });
  });

  return io;
};

module.exports = initializeSocket;

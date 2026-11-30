const { createRoom, joinRoom, reconnectPlayer, leaveRoom } = require("./room.service");

const createRoomController = async (req, res) => {
  try {
    const result = await createRoom({
      playerName: req.body?.playerName,
      maxPlayers: req.body?.maxPlayers,
    });

    return res.status(201).json({
      message: "Room created successfully.",
      ...result,
    });
  } catch (error) {
    console.error("Create room error:", error.message);

    return res.status(error.statusCode || 500).json({
      message:
        error.statusCode
          ? error.message
          : "An error occurred while creating the room.",
    });
  }
};

const joinRoomController = async (req, res) => {
  try {
    const result = await joinRoom({
      roomCode: req.body?.roomCode,
      playerName: req.body?.playerName,
    });

    return res.status(200).json({
      message: "Joined room successfully.",
      ...result,
    });
  } catch (error) {
    console.error("Join room error:", error.message);

    return res.status(error.statusCode || 500).json({
      message:
        error.statusCode
          ? error.message
          : "An error occurred while joining the room.",
    });
  }
};


const reconnectPlayerController = async (req, res) => {
  try {
    const result = await reconnectPlayer({
      roomCode: req.body?.roomCode,
      playerId: req.body?.playerId,
      reconnectToken: req.body?.reconnectToken,
    });

    return res.status(200).json({
      message: "Player reconnected successfully.",
      ...result,
    });
  } catch (error) {
    console.error("Player reconnection error:", error.message);

    return res.status(error.statusCode || 500).json({
      message:
        error.statusCode
          ? error.message
          : "An error occurred while reconnecting the player.",
    });
  }
};

const leaveRoomController = async (req, res) => {
  try {
    const { roomCode, room } = await leaveRoom({
      roomCode: req.body?.roomCode,
      playerId: req.body?.playerId,
      reconnectToken: req.body?.reconnectToken,
    });

    if (room) req.app.get("io").to(roomCode).emit("room:state", room);

    return res.status(200).json({ message: "Left room successfully." });
  } catch (error) {
    console.error("Leave room error:", error.message);

    return res.status(error.statusCode || 500).json({
      message:
        error.statusCode
          ? error.message
          : "An error occurred while leaving the room.",
    });
  }
};

module.exports = {
  createRoomController,
  joinRoomController,
  reconnectPlayerController,
  leaveRoomController,
};

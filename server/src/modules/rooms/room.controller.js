const { createRoom } = require("./room.service");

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
        error.statusCode === 400
          ? error.message
          : "An error occurred while creating the room.",
    });
  }
};

module.exports = {
  createRoomController,
};

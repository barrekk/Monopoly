const { randomBytes, randomInt, randomUUID, createHash } = require("crypto");
const Room = require("./room.model");

const ROOM_CODE_CHARS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
const MAX_CODE_ATTEMPTS = 5;

const createRoomCode = () => {
  return Array.from({ length: 6 }, () => {
    return ROOM_CODE_CHARS[randomInt(ROOM_CODE_CHARS.length)];
  }).join("");
};

const hashReconnectToken = (token) => {
  return createHash("sha256").update(token).digest("hex");
};

const createRoom = async ({ playerName, maxPlayers = 8 }) => {
  const name = typeof playerName === "string" ? playerName.trim() : "";

  if (name.length < 2 || name.length > 20) {
    const error = new Error("Player name must contain between 2 and 20 characters.");
    error.statusCode = 400;
    throw error;
  }

  if (!Number.isInteger(maxPlayers) || maxPlayers < 2 || maxPlayers > 8) {
    const error = new Error("maxPlayers must be an integer between 2 and 8.");
    error.statusCode = 400;
    throw error;
  }

  const playerId = randomUUID();
  const reconnectToken = randomBytes(32).toString("hex");
  const reconnectTokenHash = hashReconnectToken(reconnectToken);

  for (let attempt = 0; attempt < MAX_CODE_ATTEMPTS; attempt += 1) {
    try {
      const room = await Room.create({
        roomCode: createRoomCode(),
        hostPlayerId: playerId,
        maxPlayers,
        players: [
          {
            playerId,
            name,
            reconnectTokenHash,
            isConnected: true,
          },
        ],
      });

      const roomData = room.toObject();
      roomData.players = roomData.players.map(
        ({ reconnectTokenHash: _hash, ...player }) => player
      );

      return {
        room: roomData,
        playerId,
        reconnectToken,
      };
    } catch (error) {
      if (error.code === 11000 && attempt < MAX_CODE_ATTEMPTS - 1) {
        continue;
      }

      throw error;
    }
  }

  throw new Error("Could not generate a unique room code. Please try again.");
};

module.exports = {
  createRoom,
};

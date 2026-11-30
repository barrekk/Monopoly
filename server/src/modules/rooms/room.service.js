const { randomBytes, randomInt, randomUUID, createHash, timingSafeEqual } = require("crypto");
const Room = require("./room.model");

const ROOM_CODE_CHARS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
const MAX_CODE_ATTEMPTS = 5;

const createRoomCode = () => Array.from({ length: 6 }, () => ROOM_CODE_CHARS[randomInt(ROOM_CODE_CHARS.length)]).join("");
const hashReconnectToken = (token) => createHash("sha256").update(token).digest("hex");

const httpError = (statusCode, message) => Object.assign(new Error(message), { statusCode });
const normalizeCode = (roomCode) => (typeof roomCode === "string" ? roomCode.trim().toUpperCase() : "");
const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const validatePlayerName = (playerName) => {
  const name = typeof playerName === "string" ? playerName.trim() : "";
  if (name.length < 2 || name.length > 20) {
    throw httpError(400, "Player name must contain between 2 and 20 characters.");
  }
  return name;
};

const removeReconnectTokenHashes = (room) => {
  const roomData = room.toObject();
  roomData.players = roomData.players.map(({ reconnectTokenHash: _hash, ...player }) => player);
  return roomData;
};

const getRoomState = async (roomCode) => {
  const room = await Room.findOne({ roomCode: String(roomCode).toUpperCase() });
  return room ? removeReconnectTokenHashes(room) : null;
};

const createRoom = async ({ playerName, maxPlayers = 8 }) => {
  const name = validatePlayerName(playerName);
  if (!Number.isInteger(maxPlayers) || maxPlayers < 2 || maxPlayers > 8) {
    throw httpError(400, "maxPlayers must be an integer between 2 and 8.");
  }
  const playerId = randomUUID();
  const reconnectToken = randomBytes(32).toString("hex");
  const reconnectTokenHash = hashReconnectToken(reconnectToken);
  for (let attempt = 0; attempt < MAX_CODE_ATTEMPTS; attempt += 1) {
    try {
      const room = await Room.create({
        roomCode: createRoomCode(), hostPlayerId: playerId, maxPlayers,
        players: [{ playerId, name, reconnectTokenHash, isConnected: false }],
      });
      return { room: removeReconnectTokenHashes(room), playerId, reconnectToken };
    } catch (error) {
      if (error.code === 11000 && attempt < MAX_CODE_ATTEMPTS - 1) continue;
      throw error;
    }
  }
  throw new Error("Could not generate a unique room code. Please try again.");
};

const joinRoom = async ({ roomCode, playerName }) => {
  const code = normalizeCode(roomCode);
  const name = validatePlayerName(playerName);
  if (!/^[A-Z0-9]{6}$/.test(code)) {
    throw httpError(400, "Room code must contain 6 letters or numbers.");
  }
  const playerId = randomUUID();
  const reconnectToken = randomBytes(32).toString("hex");
  const sameName = new RegExp(`^${escapeRegex(name)}$`, "i");

  // Conditions and insert run in one atomic operation (no race between two joins).
  const room = await Room.findOneAndUpdate(
    {
      roomCode: code,
      status: "waiting",
      "players.name": { $not: sameName },
      $expr: { $lt: [{ $size: "$players" }, "$maxPlayers"] },
    },
    { $push: { players: { playerId, name, reconnectTokenHash: hashReconnectToken(reconnectToken), isConnected: false } } },
    { returnDocument: "after", runValidators: true }
  );

  if (!room) {
    // The update matched nothing: read the room only to explain why.
    const current = await Room.findOne({ roomCode: code });
    if (!current) throw httpError(404, "Room not found.");
    if (current.status !== "waiting") throw httpError(400, "This room is no longer accepting players.");
    if (current.players.length >= current.maxPlayers) throw httpError(400, "This room is full.");
    if (current.players.some((player) => sameName.test(player.name))) {
      throw httpError(409, "This player name is already taken in this room.");
    }
    throw httpError(409, "The room has just changed. Please try again.");
  }
  return { room: removeReconnectTokenHashes(room), playerId, reconnectToken };
};

// Only checks the player's identity. The online status is set by the socket connection.
const reconnectPlayer = async ({ roomCode, playerId, reconnectToken }) => {
  const code = normalizeCode(roomCode);
  const id = typeof playerId === "string" ? playerId.trim() : "";
  const token = typeof reconnectToken === "string" ? reconnectToken.trim() : "";
  if (!/^[A-Z0-9]{6}$/.test(code) || !id || !/^[a-f0-9]{64}$/i.test(token)) {
    throw httpError(400, "Room code, player ID, or reconnect token is invalid.");
  }
  const room = await Room.findOne({ roomCode: code, "players.playerId": id }).select("+players.reconnectTokenHash");
  if (!room) throw httpError(404, "Room or player not found.");
  const player = room.players.find((item) => item.playerId === id);
  const storedHash = player?.reconnectTokenHash;
  const providedHash = hashReconnectToken(token);
  if (typeof storedHash !== "string" || storedHash.length !== providedHash.length ||
      !timingSafeEqual(Buffer.from(storedHash, "hex"), Buffer.from(providedHash, "hex"))) {
    throw httpError(401, "Reconnect token is incorrect.");
  }
  return { room: removeReconnectTokenHashes(room), playerId: player.playerId };
};

// Targets the player by ID, so it stays correct if another player leaves at the same time.
const setPlayerConnection = async ({ roomCode, playerId, isConnected }) => {
  await Room.updateOne(
    { roomCode, "players.playerId": playerId },
    { $set: { "players.$.isConnected": isConnected } }
  );
};

const leaveRoom = async ({ roomCode, playerId, reconnectToken }) => {
  const { room: current } = await reconnectPlayer({ roomCode, playerId, reconnectToken });
  const id = playerId.trim();

  // Remove the player and, if needed, pick a new host (connected players first) atomically.
  const room = await Room.findOneAndUpdate(
    { roomCode: current.roomCode, "players.playerId": id },
    [
      { $set: { players: { $filter: { input: "$players", as: "p", cond: { $ne: ["$$p.playerId", { $literal: id }] } } } } },
      {
        $set: {
          hostPlayerId: {
            $cond: [
              { $eq: ["$hostPlayerId", { $literal: id }] },
              {
                $let: {
                  vars: {
                    next: {
                      $concatArrays: [
                        { $filter: { input: "$players", as: "p", cond: "$$p.isConnected" } },
                        "$players",
                      ],
                    },
                  },
                  in: { $ifNull: [{ $first: "$$next.playerId" }, "$hostPlayerId"] },
                },
              },
              "$hostPlayerId",
            ],
          },
        },
      },
    ],
    { returnDocument: "after", updatePipeline: true }
  );
  if (!room) throw httpError(404, "Room or player not found.");

  if (room.players.length === 0) {
    await Room.deleteOne({ _id: room._id, players: { $size: 0 } });
    return { roomCode: current.roomCode, room: null };
  }
  return { roomCode: current.roomCode, room: removeReconnectTokenHashes(room) };
};

const setPlayerDisconnected = async ({ roomCode, playerId }) => {
  const room = await Room.findOne({ roomCode, "players.playerId": playerId });
  if (!room) return;
  const player = room.players.find((item) => item.playerId === playerId);
  if (!player) return;
  player.isConnected = false;
  await room.save();
};

const startRoom = async ({ roomCode, playerId }) => {
  const code = normalizeCode(roomCode);
  // Atomic: nobody can join, leave or disconnect between the checks and the start.
  const room = await Room.findOneAndUpdate(
    {
      roomCode: code,
      hostPlayerId: playerId,
      status: "waiting",
      "players.1": { $exists: true },
      "players.isConnected": { $ne: false },
    },
    { $set: { status: "playing" } },
    { returnDocument: "after" }
  );
  if (room) return removeReconnectTokenHashes(room);

  const current = await Room.findOne({ roomCode: code });
  if (!current) throw httpError(404, "Room not found.");
  if (current.hostPlayerId !== playerId) throw httpError(403, "Only the host can start the game.");
  if (current.status !== "waiting") throw httpError(409, "This game has already started.");
  if (current.players.length < 2) throw httpError(400, "At least 2 players are required to start.");
  throw httpError(400, "All players must be connected before starting.");
};

module.exports = { createRoom, joinRoom, reconnectPlayer, setPlayerConnection, leaveRoom, getRoomState, startRoom };

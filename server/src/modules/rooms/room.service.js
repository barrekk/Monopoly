const { randomBytes, randomInt, randomUUID, createHash, timingSafeEqual } = require("crypto");
const Room = require("./room.model");

const ROOM_CODE_CHARS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
const MAX_CODE_ATTEMPTS = 5;

const createRoomCode = () => Array.from({ length: 6 }, () => ROOM_CODE_CHARS[randomInt(ROOM_CODE_CHARS.length)]).join("");
const hashReconnectToken = (token) => createHash("sha256").update(token).digest("hex");

const validatePlayerName = (playerName) => {
  const name = typeof playerName === "string" ? playerName.trim() : "";
  if (name.length < 2 || name.length > 20) {
    const error = new Error("Player name must contain between 2 and 20 characters.");
    error.statusCode = 400;
    throw error;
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
        roomCode: createRoomCode(), hostPlayerId: playerId, maxPlayers,
        players: [{ playerId, name, reconnectTokenHash, isConnected: true }],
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
  const code = typeof roomCode === "string" ? roomCode.trim().toUpperCase() : "";
  const name = validatePlayerName(playerName);
  if (!/^[A-Z0-9]{6}$/.test(code)) {
    const error = new Error("Room code must contain 6 letters or numbers.");
    error.statusCode = 400; throw error;
  }
  const room = await Room.findOne({ roomCode: code });
  if (!room) { const error = new Error("Room not found."); error.statusCode = 404; throw error; }
  if (room.status !== "waiting") { const error = new Error("This room is no longer accepting players."); error.statusCode = 400; throw error; }
  if (room.players.length >= room.maxPlayers) { const error = new Error("This room is full."); error.statusCode = 400; throw error; }
  if (room.players.some((player) => player.name.toLowerCase() === name.toLowerCase())) {
    const error = new Error("This player name is already taken in this room."); error.statusCode = 409; throw error;
  }
  const playerId = randomUUID();
  const reconnectToken = randomBytes(32).toString("hex");
  room.players.push({ playerId, name, reconnectTokenHash: hashReconnectToken(reconnectToken), isConnected: true });
  await room.save();
  return { room: removeReconnectTokenHashes(room), playerId, reconnectToken };
};

const reconnectPlayer = async ({ roomCode, playerId, reconnectToken }) => {
  const code = typeof roomCode === "string" ? roomCode.trim().toUpperCase() : "";
  const id = typeof playerId === "string" ? playerId.trim() : "";
  const token = typeof reconnectToken === "string" ? reconnectToken.trim() : "";
  if (!/^[A-Z0-9]{6}$/.test(code) || !id || !/^[a-f0-9]{64}$/i.test(token)) {
    const error = new Error("Room code, player ID, or reconnect token is invalid.");
    error.statusCode = 400; throw error;
  }
  const room = await Room.findOne({ roomCode: code, "players.playerId": id }).select("+players.reconnectTokenHash");
  if (!room) { const error = new Error("Room or player not found."); error.statusCode = 404; throw error; }
  const player = room.players.find((item) => item.playerId === id);
  const storedHash = player?.reconnectTokenHash;
  const providedHash = hashReconnectToken(token);
  if (typeof storedHash !== "string" || storedHash.length !== providedHash.length ||
      !timingSafeEqual(Buffer.from(storedHash, "hex"), Buffer.from(providedHash, "hex"))) {
    const error = new Error("Reconnect token is incorrect.");
    error.statusCode = 401; throw error;
  }
  player.isConnected = true;
  await room.save();
  return { room: removeReconnectTokenHashes(room), playerId: player.playerId };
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
  const code = typeof roomCode === "string" ? roomCode.trim().toUpperCase() : "";
  const room = await Room.findOne({ roomCode: code });
  if (!room) {
    const error = new Error("Room not found.");
    error.statusCode = 404;
    throw error;
  }
  if (room.hostPlayerId !== playerId) {
    const error = new Error("Only the host can start the game.");
    error.statusCode = 403;
    throw error;
  }
  if (room.status !== "waiting") {
    const error = new Error("This game has already started.");
    error.statusCode = 409;
    throw error;
  }
  if (room.players.length < 2) {
    const error = new Error("At least 2 players are required to start.");
    error.statusCode = 400;
    throw error;
  }
  if (room.players.some((player) => !player.isConnected)) {
    const error = new Error("All players must be connected before starting.");
    error.statusCode = 400;
    throw error;
  }

  room.status = "playing";
  await room.save();
  return removeReconnectTokenHashes(room);
};

module.exports = { createRoom, joinRoom, reconnectPlayer, setPlayerDisconnected, getRoomState, startRoom };

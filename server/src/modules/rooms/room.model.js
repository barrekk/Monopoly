const mongoose = require("mongoose");

const playerSchema = new mongoose.Schema(
  {
    playerId: {
      type: String,
      required: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 20,
    },
    reconnectTokenHash: {
      type: String,
      select: false,
    },
    isConnected: {
      type: Boolean,
      default: true,
    },
    balance: {
      type: Number,
      default: 1500,
      min: 0,
    },
    position: {
      type: Number,
      default: 0,
      min: 0,
    },
  },
  { _id: false }
);

const roomSchema = new mongoose.Schema(
  {
    roomCode: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
      trim: true,
      minlength: 6,
      maxlength: 6,
    },
    hostPlayerId: {
      type: String,
      required: true,
    },
    players: {
      type: [playerSchema],
      default: [],
      validate: {
        validator: (players) => players.length <= 8,
        message: "A room cannot have more than 8 players.",
      },
    },
    maxPlayers: {
      type: Number,
      default: 8,
      min: 2,
      max: 8,
    },
    status: {
      type: String,
      enum: ["waiting", "playing", "finished"],
      default: "waiting",
    },
  },
  {
    timestamps: true,
  }
);

roomSchema.index({ roomCode: 1 }, { unique: true });

module.exports = mongoose.model("Room", roomSchema);

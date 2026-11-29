const express = require("express");
const {
  createRoomController,
  joinRoomController,
  reconnectPlayerController,
} = require("./room.controller");

const router = express.Router();

router.post("/", createRoomController);
router.post("/join", joinRoomController);
router.post("/reconnect", reconnectPlayerController);

module.exports = router;

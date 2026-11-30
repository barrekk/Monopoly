const express = require("express");
const {
  createRoomController,
  joinRoomController,
  reconnectPlayerController,
  leaveRoomController,
} = require("./room.controller");

const router = express.Router();

router.post("/", createRoomController);
router.post("/join", joinRoomController);
router.post("/reconnect", reconnectPlayerController);
router.post("/leave", leaveRoomController);

module.exports = router;

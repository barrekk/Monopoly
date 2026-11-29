const express = require("express");
const {
  createRoomController,
  joinRoomController,
} = require("./room.controller");

const router = express.Router();

router.post("/", createRoomController);
router.post("/join", joinRoomController);

module.exports = router;

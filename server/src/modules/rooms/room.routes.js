const express = require("express");
const { createRoomController } = require("./room.controller");

const router = express.Router();

router.post("/", createRoomController);

module.exports = router;

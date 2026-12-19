const express = require("express");

const {
  adaptContent
} = require("../controllers/aiController");

const router = express.Router();

router.post("/adapt", adaptContent);

module.exports = router;
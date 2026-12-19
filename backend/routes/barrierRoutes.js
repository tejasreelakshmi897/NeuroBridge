const express = require("express");

const {
  analyzeMaterial
} = require("../controllers/barrierController");

const router = express.Router();

router.post("/analyze", analyzeMaterial);

module.exports = router;
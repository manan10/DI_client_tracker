const express = require("express");
const router = express.Router();
const marketController = require("../controllers/marketController");
const { protect } = require("../../authentication/authmiddleware");

router.get("/indices", protect, marketController.getMarketIndices);

module.exports = router;

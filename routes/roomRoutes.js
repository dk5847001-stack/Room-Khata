const express = require("express");
const roomController = require("../controllers/roomController");

const router = express.Router();

router.get("/", roomController.renderHome);
router.get("/health", (req, res) => res.json({ status: "ok" }));
router.get("/dashboard", roomController.renderDashboard);

module.exports = router;

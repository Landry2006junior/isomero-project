const express = require("express");
const router = express.Router();
const analyticsController = require("../controllers/AnalyticsController");
const authMiddleware = require("../middleware/authMiddleware");
const requireRole = require("../middleware/requireRole");

router.get("/analytics/likes", authMiddleware, requireRole("admin"), analyticsController.getLikeAnalytics);

module.exports = router;

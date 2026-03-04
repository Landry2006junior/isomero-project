const express = require("express");
const router = express.Router();
const holdController = require("../controllers/HoldController");
const authMiddleware = require("../middleware/authMiddleware");

router.post("/holds", authMiddleware, holdController.createHold);
router.get("/holds", authMiddleware, holdController.getHolds);
router.patch("/holds/:id/cancel", authMiddleware, holdController.cancelHold);
router.post("/holds/:id/pickup", authMiddleware, holdController.pickupHold);

module.exports = router;

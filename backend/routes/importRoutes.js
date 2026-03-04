const express = require("express");
const router = express.Router();
const importController = require("../controllers/ImportController");
const authMiddleware = require("../middleware/authMiddleware");
const requireRole = require("../middleware/requireRole");

router.get("/import/search", authMiddleware, requireRole("admin"), importController.searchExternalBooks);
router.post("/import/books", authMiddleware, requireRole("admin"), importController.importBooks);

module.exports = router;

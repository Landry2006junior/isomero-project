const express = require("express");
const router = express.Router();
const bookController = require("../controllers/BookController");
const authMiddleware = require("../middleware/authMiddleware");
const requireRole = require("../middleware/requireRole");

// Book CRUD (admin-only for write)
router.post("/books", authMiddleware, requireRole("admin"), bookController.addBook);
router.get("/books", bookController.getBooks);
router.get("/books/:id", bookController.getBookById);
router.put("/books/:id", authMiddleware, requireRole("admin"), bookController.updateBook);
router.delete("/books/:id", authMiddleware, requireRole("admin"), bookController.deleteBook);
router.patch("/books/:id/mark-lost", authMiddleware, requireRole("admin"), bookController.markBookLost);
router.patch("/books/:id/mark-damaged", authMiddleware, requireRole("admin"), bookController.markBookDamaged);
router.post("/books/:id/like", authMiddleware, bookController.likeBook);
router.post("/books/:id/unlike", authMiddleware, bookController.unlikeBook);

module.exports = router;

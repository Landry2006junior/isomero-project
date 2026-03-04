const express = require("express");
const router = express.Router();
const authorController = require("../controllers/AuthorController");

// Author CRUD
router.post("/authors", authorController.addAuthor);
router.get("/authors", authorController.getAuthors);
router.get("/authors/:id", authorController.getAuthorById);
router.put("/authors/:id", authorController.updateAuthor);
router.delete("/authors/:id", authorController.deleteAuthor);

module.exports = router;

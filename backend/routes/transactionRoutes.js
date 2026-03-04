const express = require("express");
const router = express.Router();
const transactionController = require("../controllers/TransactionController");
const authMiddleware = require("../middleware/authMiddleware");

// Borrow & Return
router.post("/transactions/borrow", authMiddleware, transactionController.borrowBook);
router.post("/transactions/return", authMiddleware, transactionController.returnBook);
router.post("/transactions/renew", authMiddleware, transactionController.renewBook);

// Get all transactions / single transaction
router.get("/transactions", authMiddleware, transactionController.getTransactions);
router.get("/transactions/:id", authMiddleware, transactionController.getTransactionById);

module.exports = router;

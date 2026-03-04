const express = require("express");
const router = express.Router();
const userController = require("../controllers/UserController"); // make sure filename casing matches
const authMiddleware = require("../middleware/authMiddleware");
const requireRole = require("../middleware/requireRole");

// Debugging line
console.log("Loaded userController:", userController);

// Public routes
router.post("/users/register", userController.registerUser);
router.post("/users/login", userController.loginUser);

// Protected routes
router.get("/users/profile", authMiddleware, userController.getUserProfile);
router.put("/users/:id", authMiddleware, requireRole("admin"), userController.updateUser);
router.delete("/users/:id", authMiddleware, requireRole("admin"), userController.deleteUser);

module.exports = router;

const User = require("../models/Users");

const requireRole = (...allowedRoles) => async (req, res, next) => {
  try {
    const user = await User.findById(req.user?.id).select("role");
    if (!user) {
      return res.status(401).json({ message: "User not found" });
    }

    if (!allowedRoles.includes(user.role)) {
      return res.status(403).json({ message: "Insufficient permissions" });
    }

    req.currentUser = user;
    next();
  } catch (error) {
    res.status(500).json({ message: "Server error", error });
  }
};

module.exports = requireRole;

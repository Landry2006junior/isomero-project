const Hold = require("../models/Hold");
const Book = require("../models/Book");
const User = require("../models/Users");
const Transaction = require("../models/Transaction");
const { getRolePolicy } = require("../utils/loanPolicy");

const ensureMembershipActive = (user) => {
  const now = new Date();
  if (user?.membership?.status && user.membership.status !== "active") {
    return { ok: false, message: "Membership is not active" };
  }
  if (user?.membership?.expiresAt && user.membership.expiresAt < now) {
    return { ok: false, message: "Membership has expired" };
  }
  return { ok: true };
};

// Place a hold
exports.createHold = async (req, res) => {
  try {
    const { bookId } = req.body;
    const user = await User.findById(req.user?.id);
    if (!user) {
      return res.status(401).json({ message: "User not found" });
    }

    const book = await Book.findById(bookId);
    if (!book) {
      return res.status(404).json({ message: "Book not found" });
    }
    if (book.status === "available") {
      return res.status(400).json({ message: "Book is available. Borrow it instead." });
    }
    if (["lost", "damaged"].includes(book.status)) {
      return res.status(400).json({ message: "Book cannot be held" });
    }

    const membershipCheck = ensureMembershipActive(user);
    if (!membershipCheck.ok) {
      return res.status(403).json({ message: membershipCheck.message });
    }

    const existingHold = await Hold.findOne({
      userId: user._id,
      bookId,
      status: { $in: ["queued", "ready"] },
    });
    if (existingHold) {
      return res.status(400).json({ message: "You already have an active hold for this book" });
    }

    const activeHoldCount = await Hold.countDocuments({
      bookId,
      status: { $in: ["queued", "ready"] },
    });
    const hold = await Hold.create({
      userId: user._id,
      bookId,
      queuePosition: activeHoldCount + 1,
    });

    res.status(201).json({ message: "Hold placed successfully", hold });
  } catch (error) {
    res.status(500).json({ message: "Server error", error });
  }
};

// Cancel a hold
exports.cancelHold = async (req, res) => {
  try {
    const hold = await Hold.findById(req.params.id);
    if (!hold) {
      return res.status(404).json({ message: "Hold not found" });
    }

    const user = await User.findById(req.user?.id).select("role");
    if (!user) {
      return res.status(401).json({ message: "User not found" });
    }
    if (user.role !== "admin" && hold.userId.toString() !== req.user.id) {
      return res.status(403).json({ message: "Insufficient permissions" });
    }

    hold.status = "cancelled";
    hold.cancelledAt = new Date();
    await hold.save();

    res.json({ message: "Hold cancelled", hold });
  } catch (error) {
    res.status(500).json({ message: "Server error", error });
  }
};

// Pick up a ready hold
exports.pickupHold = async (req, res) => {
  try {
    const hold = await Hold.findById(req.params.id);
    if (!hold) {
      return res.status(404).json({ message: "Hold not found" });
    }

    const user = await User.findById(req.user?.id);
    if (!user) {
      return res.status(401).json({ message: "User not found" });
    }
    if (user.role !== "admin" && hold.userId.toString() !== req.user.id) {
      return res.status(403).json({ message: "Insufficient permissions" });
    }
    if (hold.status !== "ready") {
      return res.status(400).json({ message: "Hold is not ready for pickup" });
    }

    const holdUser = await User.findById(hold.userId);
    if (!holdUser) {
      return res.status(404).json({ message: "Hold owner not found" });
    }

    const book = await Book.findById(hold.bookId);
    if (!book) {
      return res.status(404).json({ message: "Book not found" });
    }
    if (["lost", "damaged"].includes(book.status)) {
      return res.status(400).json({ message: "Book is not available for borrowing" });
    }

    const membershipCheck = ensureMembershipActive(holdUser);
    if (!membershipCheck.ok) {
      return res.status(403).json({ message: membershipCheck.message });
    }

    const policy = getRolePolicy(holdUser.role);
    const activeBorrowCount = await Transaction.countDocuments({
      userId: hold.userId,
      status: { $in: ["borrowed", "overdue"] },
    });
    if (activeBorrowCount >= policy.borrowLimit) {
      return res.status(400).json({ message: "Borrowing limit reached" });
    }

    const dueDate = new Date();
    dueDate.setDate(dueDate.getDate() + policy.loanPeriodDays);

    const transaction = await Transaction.create({
      userId: hold.userId,
      bookId: hold.bookId,
      dueDate,
    });

    hold.status = "fulfilled";
    hold.fulfilledAt = new Date();
    await hold.save();

    book.status = "borrowed";
    book.available = false;
    await book.save();

    res.status(201).json({ message: "Hold picked up successfully", transaction });
  } catch (error) {
    res.status(500).json({ message: "Server error", error });
  }
};

// List holds
exports.getHolds = async (req, res) => {
  try {
    const user = await User.findById(req.user?.id).select("role");
    if (!user) {
      return res.status(401).json({ message: "User not found" });
    }

    const filter = {};
    if (user.role !== "admin") {
      filter.userId = req.user.id;
    } else if (req.query.userId) {
      filter.userId = req.query.userId;
    }
    if (req.query.bookId) {
      filter.bookId = req.query.bookId;
    }

    const holds = await Hold.find(filter)
      .populate("userId", "FirstName LastName Email")
      .populate("bookId", "title ISBN");

    res.json(holds);
  } catch (error) {
    res.status(500).json({ message: "Server error", error });
  }
};

const Transaction = require("../models/Transaction");
const Book = require("../models/Book");
const User = require("../models/Users");
const Hold = require("../models/Hold");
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

const resolveUsers = async (req) => {
  const authUser = await User.findById(req.user?.id);
  if (!authUser) {
    return { error: { status: 401, message: "User not found" } };
  }

  let targetUser = authUser;
  if (authUser.role === "admin" && req.body?.userId) {
    targetUser = await User.findById(req.body.userId);
    if (!targetUser) {
      return { error: { status: 404, message: "Target user not found" } };
    }
  }

  return { authUser, targetUser };
};

// Borrow a book
exports.borrowBook = async (req, res) => {
  try {
    const { bookId } = req.body;
    const { authUser, targetUser, error } = await resolveUsers(req);
    if (error) {
      return res.status(error.status).json({ message: error.message });
    }

    const book = await Book.findById(bookId);
    if (!book) {
      return res.status(404).json({ message: "Book not found" });
    }
    if (["lost", "damaged"].includes(book.status)) {
      return res.status(400).json({ message: "Book is not available for borrowing" });
    }

    const membershipCheck = ensureMembershipActive(targetUser);
    if (!membershipCheck.ok) {
      return res.status(403).json({ message: membershipCheck.message });
    }

    const policy = getRolePolicy(targetUser.role);
    const activeBorrowCount = await Transaction.countDocuments({
      userId: targetUser._id,
      status: { $in: ["borrowed", "overdue"] },
    });
    if (activeBorrowCount >= policy.borrowLimit) {
      return res.status(400).json({ message: "Borrowing limit reached" });
    }

    const activeHolds = await Hold.find({
      bookId,
      status: { $in: ["queued", "ready"] },
    }).sort({ requestedAt: 1 });
    const userReadyHold = activeHolds.find(
      (hold) => hold.status === "ready" && hold.userId.toString() === targetUser._id.toString()
    );

    if (book.status !== "available") {
      if (!userReadyHold) {
        return res.status(400).json({ message: "Book not available. Place a hold instead." });
      }
    } else if (activeHolds.length > 0) {
      const firstHold = activeHolds[0];
      if (firstHold.userId.toString() !== targetUser._id.toString()) {
        return res.status(400).json({ message: "Book is reserved for another patron" });
      }
    }

    const dueDate = new Date();
    dueDate.setDate(dueDate.getDate() + policy.loanPeriodDays);

    const transaction = new Transaction({
      userId: targetUser._id,
      bookId,
      dueDate,
    });

    await transaction.save();

    book.status = "borrowed";
    book.available = false;
    await book.save();

    if (userReadyHold) {
      userReadyHold.status = "fulfilled";
      userReadyHold.fulfilledAt = new Date();
      await userReadyHold.save();
    }

    res.status(201).json({ message: "Book borrowed successfully", transaction });
  } catch (error) {
    res.status(500).json({ message: "Server error", error });
  }
};

// Return a book
exports.returnBook = async (req, res) => {
  try {
    const { transactionId, amountPaid } = req.body;

    const transaction = await Transaction.findById(transactionId);
    if (!transaction) {
      return res.status(404).json({ message: "Transaction not found" });
    }
    const authUser = await User.findById(req.user?.id).select("role");
    if (!authUser) {
      return res.status(401).json({ message: "User not found" });
    }
    if (authUser.role !== "admin" && transaction.userId.toString() !== req.user.id) {
      return res.status(403).json({ message: "You can only return your own borrowed books" });
    }
    if (transaction.status !== "borrowed") {
      return res.status(400).json({ message: "Invalid transaction: book is not currently borrowed" });
    }

    transaction.returnDate = new Date();
    transaction.status = "returned";
    if (amountPaid !== undefined && amountPaid !== null) {
      transaction.amountPaid = Number(amountPaid) || 0;
    }
    await transaction.save();

    const book = await Book.findById(transaction.bookId);
    if (book) {
      if (!["lost", "damaged"].includes(book.status)) {
        const nextHold = await Hold.findOne({
          bookId: book._id,
          status: "queued",
        }).sort({ requestedAt: 1 });

        if (nextHold) {
          const holdUser = await User.findById(nextHold.userId).select("role");
          const policy = getRolePolicy(holdUser?.role);
          const readyUntil = new Date();
          readyUntil.setDate(readyUntil.getDate() + policy.holdPickupWindowDays);
          nextHold.status = "ready";
          nextHold.readyUntil = readyUntil;
          await nextHold.save();

          book.status = "on_hold";
          book.available = false;
        } else {
          book.status = "available";
          book.available = true;
        }

        await book.save();
      }
    }

    res.json({ message: "Book returned successfully", transaction });
  } catch (error) {
    res.status(500).json({ message: "Server error", error });
  }
};

// Renew a book
exports.renewBook = async (req, res) => {
  try {
    const { transactionId } = req.body;

    const transaction = await Transaction.findById(transactionId);
    if (!transaction) {
      return res.status(404).json({ message: "Transaction not found" });
    }

    const authUser = await User.findById(req.user?.id);
    if (!authUser) {
      return res.status(401).json({ message: "User not found" });
    }
    if (authUser.role !== "admin" && transaction.userId.toString() !== req.user.id) {
      return res.status(403).json({ message: "You can only renew your own borrowed books" });
    }
    if (transaction.status !== "borrowed") {
      return res.status(400).json({ message: "Only active borrowed books can be renewed" });
    }

    const txnUser = await User.findById(transaction.userId);
    if (!txnUser) {
      return res.status(404).json({ message: "Borrower not found" });
    }

    const membershipCheck = ensureMembershipActive(txnUser);
    if (!membershipCheck.ok) {
      return res.status(403).json({ message: membershipCheck.message });
    }

    const policy = getRolePolicy(txnUser.role);
    if (transaction.renewalCount >= policy.maxRenewals) {
      return res.status(400).json({ message: "Renewal limit reached" });
    }

    const now = new Date();
    const baseDate = transaction.dueDate > now ? transaction.dueDate : now;
    const newDueDate = new Date(baseDate);
    newDueDate.setDate(newDueDate.getDate() + policy.loanPeriodDays);

    transaction.renewals.push({
      renewedAt: now,
      previousDueDate: transaction.dueDate,
      newDueDate,
      renewedBy: authUser._id,
    });
    transaction.renewalCount += 1;
    transaction.dueDate = newDueDate;
    await transaction.save();

    res.json({ message: "Book renewed successfully", transaction });
  } catch (error) {
    res.status(500).json({ message: "Server error", error });
  }
};

// Get all transactions
exports.getTransactions = async (req, res) => {
  try {
    const authUser = await User.findById(req.user?.id).select("role");
    if (!authUser) {
      return res.status(401).json({ message: "User not found" });
    }

    const filter = {};
    if (authUser.role !== "admin" || req.query.mine === "true") {
      filter.userId = req.user.id;
    }

    const transactions = await Transaction.find(filter)
      .populate("userId", "FirstName LastName Email")
      .populate("bookId", "title ISBN");
    res.json(transactions);
  } catch (error) {
    res.status(500).json({ message: "Server error", error });
  }
};

// Get transaction by ID
exports.getTransactionById = async (req, res) => {
  try {
    const transaction = await Transaction.findById(req.params.id)
      .populate("userId", "FirstName LastName Email")
      .populate("bookId", "title ISBN");
    if (!transaction) {
      return res.status(404).json({ message: "Transaction not found" });
    }
    const authUser = await User.findById(req.user?.id).select("role");
    if (!authUser) {
      return res.status(401).json({ message: "User not found" });
    }
    if (authUser.role !== "admin" && transaction.userId._id.toString() !== req.user.id) {
      return res.status(403).json({ message: "Insufficient permissions" });
    }
    res.json(transaction);
  } catch (error) {
    res.status(500).json({ message: "Server error", error });
  }
};

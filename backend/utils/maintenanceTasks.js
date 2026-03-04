const mongoose = require("mongoose");
const Transaction = require("../models/Transaction");
const Hold = require("../models/Hold");
const Book = require("../models/Book");
const User = require("../models/Users");
const { getRolePolicy } = require("./loanPolicy");

const markOverdueTransactions = async () => {
  const now = new Date();
  const result = await Transaction.updateMany(
    { status: "borrowed", dueDate: { $lt: now } },
    { $set: { status: "overdue" } }
  );
  return result;
};

const processExpiredHolds = async () => {
  const now = new Date();
  const expiredHolds = await Hold.find({
    status: "ready",
    readyUntil: { $lt: now },
  });

  for (const hold of expiredHolds) {
    hold.status = "expired";
    await hold.save();

    const nextHold = await Hold.findOne({
      bookId: hold.bookId,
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

      const book = await Book.findById(hold.bookId);
      if (book && !["lost", "damaged"].includes(book.status)) {
        book.status = "on_hold";
        book.available = false;
        await book.save();
      }
    } else {
      const activeLoan = await Transaction.exists({
        bookId: hold.bookId,
        status: { $in: ["borrowed", "overdue"] },
      });
      if (!activeLoan) {
        const book = await Book.findById(hold.bookId);
        if (book && !["lost", "damaged"].includes(book.status)) {
          book.status = "available";
          book.available = true;
          await book.save();
        }
      }
    }
  }
};

const runMaintenanceTasks = async () => {
  if (mongoose.connection.readyState !== 1) {
    return;
  }
  await markOverdueTransactions();
  await processExpiredHolds();
};

module.exports = {
  markOverdueTransactions,
  processExpiredHolds,
  runMaintenanceTasks,
};

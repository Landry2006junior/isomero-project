const mongoose = require("mongoose");

const transactionSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  bookId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Book",
    required: true,
  },
  borrowDate: {
    type: Date,
    default: Date.now,
  },
  dueDate: {
    type: Date,
    required: true,
  },
  returnDate: {
    type: Date,
  },
  amountPaid: {
    type: Number,
    default: 0,
    min: 0,
  },
  status: {
    type: String,
    enum: ["borrowed", "returned", "overdue"],
    default: "borrowed",
  },
  renewalCount: {
    type: Number,
    default: 0,
    min: 0,
  },
  renewals: [
    {
      renewedAt: {
        type: Date,
        required: true,
      },
      previousDueDate: {
        type: Date,
        required: true,
      },
      newDueDate: {
        type: Date,
        required: true,
      },
      renewedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true,
      },
    },
  ],
});

module.exports = mongoose.model("Transaction", transactionSchema);

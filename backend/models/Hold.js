const mongoose = require("mongoose");

const holdSchema = new mongoose.Schema({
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
  status: {
    type: String,
    enum: ["queued", "ready", "cancelled", "fulfilled", "expired"],
    default: "queued",
  },
  queuePosition: {
    type: Number,
    min: 1,
  },
  requestedAt: {
    type: Date,
    default: Date.now,
  },
  readyUntil: {
    type: Date,
  },
  fulfilledAt: {
    type: Date,
  },
  cancelledAt: {
    type: Date,
  },
});

module.exports = mongoose.model("Hold", holdSchema);

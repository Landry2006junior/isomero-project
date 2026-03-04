const Book = require("../models/Book");

exports.getLikeAnalytics = async (req, res) => {
  try {
    const topGenres = await Book.aggregate([
      { $group: { _id: "$genre", likes: { $sum: "$likeCount" } } },
      { $sort: { likes: -1 } },
      { $limit: 5 },
    ]);

    const topTypes = await Book.aggregate([
      { $group: { _id: "$type", likes: { $sum: "$likeCount" } } },
      { $sort: { likes: -1 } },
      { $limit: 5 },
    ]);

    res.json({ topGenres, topTypes });
  } catch (error) {
    res.status(500).json({ message: "Server error", error });
  }
};

const Book = require("../models/Book");

const syncAvailabilityFromStatus = (book) => {
  if (book.status) {
    book.available = book.status === "available";
  }
};

const deriveStatusFromAvailability = (book) => {
  if (!book.status && typeof book.available === "boolean") {
    book.status = book.available ? "available" : "borrowed";
  }
};

// Add new book
exports.addBook = async (req, res) => {
  try {
    const {
      title,
      ISBN,
      genre,
      publishedYear,
      author,
      type,
      publisher,
      edition,
      language,
      pageCount,
      coverImageUrl,
      media,
      status,
      available,
      conditionNotes,
    } = req.body;

    const newBook = new Book({
      title,
      ISBN,
      genre,
      publishedYear,
      author,
      type,
      publisher,
      edition,
      language,
      pageCount,
      coverImageUrl,
      media,
      status,
      available,
      conditionNotes,
    });
    deriveStatusFromAvailability(newBook);
    syncAvailabilityFromStatus(newBook);
    await newBook.save();

    res.status(201).json({ message: "Book added successfully", newBook });
  } catch (error) {
    res.status(500).json({ message: "Server error", error });
  }
};

// Get all books with author info
exports.getBooks = async (req, res) => {
  try {
    const books = await Book.find().populate("author");
    res.json(books);
  } catch (error) {
    res.status(500).json({ message: "Server error", error });
  }
};

// Get book by ID
exports.getBookById = async (req, res) => {
  try {
    const book = await Book.findById(req.params.id).populate("author");
    if (!book) {
      return res.status(404).json({ message: "Book not found" });
    }
    res.json(book);
  } catch (error) {
    res.status(500).json({ message: "Server error", error });
  }
};

// Update book
exports.updateBook = async (req, res) => {
  try {
    const updatedBook = await Book.findById(req.params.id);
    if (!updatedBook) {
      return res.status(404).json({ message: "Book not found" });
    }

    Object.assign(updatedBook, req.body);
    deriveStatusFromAvailability(updatedBook);
    syncAvailabilityFromStatus(updatedBook);
    await updatedBook.save();
    await updatedBook.populate("author");

    res.json({ message: "Book updated successfully", updatedBook });
  } catch (error) {
    res.status(500).json({ message: "Server error", error });
  }
};

// Delete book
exports.deleteBook = async (req, res) => {
  try {
    const deletedBook = await Book.findByIdAndDelete(req.params.id);
    if (!deletedBook) {
      return res.status(404).json({ message: "Book not found" });
    }

    res.json({ message: "Book deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: "Server error", error });
  }
};

// Like a book
exports.likeBook = async (req, res) => {
  try {
    const book = await Book.findById(req.params.id);
    if (!book) {
      return res.status(404).json({ message: "Book not found" });
    }

    const userId = req.user?.id;
    if (!userId) {
      return res.status(401).json({ message: "User not found" });
    }

    const alreadyLiked = book.likedBy.some((id) => id.toString() === userId);
    if (alreadyLiked) {
      return res.json({ message: "Book already liked", book });
    }

    book.likedBy.push(userId);
    book.likeCount += 1;
    await book.save();

    res.json({ message: "Book liked", book });
  } catch (error) {
    res.status(500).json({ message: "Server error", error });
  }
};

// Unlike a book
exports.unlikeBook = async (req, res) => {
  try {
    const book = await Book.findById(req.params.id);
    if (!book) {
      return res.status(404).json({ message: "Book not found" });
    }

    const userId = req.user?.id;
    if (!userId) {
      return res.status(401).json({ message: "User not found" });
    }

    const index = book.likedBy.findIndex((id) => id.toString() === userId);
    if (index === -1) {
      return res.json({ message: "Book not liked", book });
    }

    book.likedBy.splice(index, 1);
    book.likeCount = Math.max(0, book.likeCount - 1);
    await book.save();

    res.json({ message: "Book unliked", book });
  } catch (error) {
    res.status(500).json({ message: "Server error", error });
  }
};

// Mark book lost (admin only)
exports.markBookLost = async (req, res) => {
  try {
    const book = await Book.findById(req.params.id);
    if (!book) {
      return res.status(404).json({ message: "Book not found" });
    }

    book.status = "lost";
    book.available = false;
    await book.save();

    res.json({ message: "Book marked as lost", book });
  } catch (error) {
    res.status(500).json({ message: "Server error", error });
  }
};

// Mark book damaged (admin only)
exports.markBookDamaged = async (req, res) => {
  try {
    const book = await Book.findById(req.params.id);
    if (!book) {
      return res.status(404).json({ message: "Book not found" });
    }

    book.status = "damaged";
    book.available = false;
    if (req.body?.conditionNotes) {
      book.conditionNotes = req.body.conditionNotes;
    }
    await book.save();

    res.json({ message: "Book marked as damaged", book });
  } catch (error) {
    res.status(500).json({ message: "Server error", error });
  }
};

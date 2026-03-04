const Author = require("../models/Author");
const Book = require("../models/Book");

// Create new author
exports.addAuthor = async (req, res) => {
  try {
    const { name, bio, birthDate, nationality } = req.body;

    const newAuthor = new Author({ name, bio, birthDate, nationality });
    await newAuthor.save();

    res.status(201).json({ message: "Author added successfully", newAuthor });
  } catch (error) {
    res.status(500).json({ message: "Server error", error });
  }
};

// Get all authors
exports.getAuthors = async (req, res) => {
  try {
    const authors = await Author.find();
    res.json(authors);
  } catch (error) {
    res.status(500).json({ message: "Server error", error });
  }
};

// Get author by ID (with books populated)
exports.getAuthorById = async (req, res) => {
  try {
    const author = await Author.findById(req.params.id);
    if (!author) {
      return res.status(404).json({ message: "Author not found" });
    }

    const books = await Book.find({ author: author._id });
    res.json({ author, books });
  } catch (error) {
    res.status(500).json({ message: "Server error", error });
  }
};

// Update author
exports.updateAuthor = async (req, res) => {
  try {
    const updatedAuthor = await Author.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    );

    if (!updatedAuthor) {
      return res.status(404).json({ message: "Author not found" });
    }

    res.json({ message: "Author updated successfully", updatedAuthor });
  } catch (error) {
    res.status(500).json({ message: "Server error", error });
  }
};

// Delete author
exports.deleteAuthor = async (req, res) => {
  try {
    const deletedAuthor = await Author.findByIdAndDelete(req.params.id);
    if (!deletedAuthor) {
      return res.status(404).json({ message: "Author not found" });
    }

    res.json({ message: "Author deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: "Server error", error });
  }
};

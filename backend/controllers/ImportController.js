const Book = require("../models/Book");

const fetchJson = async (url) => {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Failed to fetch ${url}`);
  }
  return response.json();
};

const normalizeText = (value) => (value ? String(value).trim() : "");

const mapOpenLibraryDoc = (doc) => {
  const coverId = doc.cover_i;
  return {
    source: "openlibrary",
    sourceId: doc.key,
    title: doc.title || "Untitled",
    authorName: Array.isArray(doc.author_name) ? doc.author_name[0] : "Unknown",
    publishedYear: doc.first_publish_year,
    ISBN: Array.isArray(doc.isbn) ? doc.isbn[0] : undefined,
    genre: Array.isArray(doc.subject) ? doc.subject[0] : undefined,
    type: doc.physical_format || doc.printdisabled_s,
    language: Array.isArray(doc.language) ? doc.language[0] : undefined,
    pageCount: doc.number_of_pages_median,
    coverImageUrl: coverId ? `https://covers.openlibrary.org/b/id/${coverId}-L.jpg` : undefined,
  };
};

const mapGoogleBook = (item) => {
  const info = item.volumeInfo || {};
  const identifiers = info.industryIdentifiers || [];
  const isbn = identifiers.find((id) => id.type?.includes("ISBN"))?.identifier;
  return {
    source: "google",
    sourceId: item.id,
    title: info.title || "Untitled",
    authorName: Array.isArray(info.authors) ? info.authors[0] : "Unknown",
    publishedYear: info.publishedDate ? Number(String(info.publishedDate).slice(0, 4)) : undefined,
    ISBN: isbn,
    genre: Array.isArray(info.categories) ? info.categories[0] : undefined,
    type: info.printType,
    language: info.language,
    pageCount: info.pageCount,
    coverImageUrl: info.imageLinks?.thumbnail || info.imageLinks?.smallThumbnail,
  };
};

exports.searchExternalBooks = async (req, res) => {
  try {
    const query = normalizeText(req.query.q);
    if (!query) {
      return res.status(400).json({ message: "Query is required" });
    }

    const limit = Math.min(Number(req.query.limit) || 10, 20);

    const openLibraryUrl = `https://openlibrary.org/search.json?q=${encodeURIComponent(query)}&limit=${limit}`;
    const googleKey = process.env.GOOGLE_BOOKS_API_KEY;
    const googleUrl = `https://www.googleapis.com/books/v1/volumes?q=${encodeURIComponent(query)}&maxResults=${limit}${
      googleKey ? `&key=${googleKey}` : ""
    }`;

    const [openLibrary, googleBooks] = await Promise.allSettled([
      fetchJson(openLibraryUrl),
      fetchJson(googleUrl),
    ]);

    const openLibraryResults =
      openLibrary.status === "fulfilled" && Array.isArray(openLibrary.value.docs)
        ? openLibrary.value.docs.map(mapOpenLibraryDoc)
        : [];
    const googleResults =
      googleBooks.status === "fulfilled" && Array.isArray(googleBooks.value.items)
        ? googleBooks.value.items.map(mapGoogleBook)
        : [];

    res.json({
      query,
      openLibrary: openLibraryResults,
      googleBooks: googleResults,
    });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

exports.importBooks = async (req, res) => {
  try {
    const books = Array.isArray(req.body?.books) ? req.body.books : [];
    if (!books.length) {
      return res.status(400).json({ message: "No books provided" });
    }

    const created = [];
    for (const book of books) {
      if (!book.title || !book.author) {
        continue;
      }
      const record = await Book.create({
        title: book.title,
        ISBN: book.ISBN || `${book.source || "import"}-${Date.now()}-${Math.random()}`,
        author: book.author,
        genre: book.genre || "General",
        type: book.type,
        publishedYear: book.publishedYear,
        publisher: book.publisher,
        edition: book.edition,
        language: book.language,
        pageCount: book.pageCount,
        coverImageUrl: book.coverImageUrl,
        available: true,
        status: "available",
      });
      created.push(record);
    }

    res.status(201).json({ message: "Books imported", created });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

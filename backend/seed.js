const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const dotenv = require("dotenv");

dotenv.config();

const User = require("./models/Users");
const Author = require("./models/Author");
const Book = require("./models/Book");
const Transaction = require("./models/Transaction");
const Hold = require("./models/Hold");

const daysFromNow = (days) => {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return date;
};

const seedUsers = async () => {
  const [adminPassword, userPassword] = await Promise.all([
    bcrypt.hash("admin123", 10),
    bcrypt.hash("user123", 10),
  ]);

  const users = await User.insertMany([
    {
      FirstName: "Admin",
      LastName: "Isomero",
      Email: "admin@isomero.com",
      password: adminPassword,
      role: "admin",
      membership: {
        cardNumber: "LIB-ADMIN-0001",
        status: "active",
        expiresAt: daysFromNow(365 * 2),
      },
    },
    {
      FirstName: "John",
      LastName: "Doe",
      Email: "john@example.com",
      password: userPassword,
      role: "user",
      membership: {
        cardNumber: "LIB-USER-0001",
        status: "active",
        expiresAt: daysFromNow(365),
      },
    },
  ]);

  return { adminUser: users[0], regularUser: users[1] };
};

const seedAuthors = async () => {
  const [orwell, tolkien, rowling, christie] = await Author.insertMany([
    {
      name: "George Orwell",
      bio: "English novelist best known for Nineteen Eighty-Four and Animal Farm.",
      birthDate: new Date("1903-06-25"),
      nationality: "British",
    },
    {
      name: "J.R.R. Tolkien",
      bio: "Author of The Hobbit and The Lord of the Rings.",
      birthDate: new Date("1892-01-03"),
      nationality: "British",
    },
    {
      name: "J.K. Rowling",
      bio: "British author of the Harry Potter fantasy series.",
      birthDate: new Date("1965-07-31"),
      nationality: "British",
    },
    {
      name: "Agatha Christie",
      bio: "Queen of Crime, best-selling fiction writer of all time.",
      birthDate: new Date("1890-09-15"),
      nationality: "British",
    },
  ]);

  return { orwell, tolkien, rowling, christie };
};

const seedBooks = async ({ orwell, tolkien, rowling, christie }) => {
  const books = await Book.insertMany([
    {
      title: "1984",
      ISBN: "978-0451524935",
      author: orwell._id,
      genre: "Dystopian Fiction",
      type: "Hardcover",
      publishedYear: 1949,
      publisher: "Secker & Warburg",
      edition: "1st",
      language: "English",
      pageCount: 328,
      coverImageUrl: "https://covers.openlibrary.org/b/id/7222246-L.jpg",
      likeCount: 4,
      available: true,
      status: "available",
    },
    {
      title: "Animal Farm",
      ISBN: "978-0451526342",
      author: orwell._id,
      genre: "Political Satire",
      type: "Paperback",
      publishedYear: 1945,
      publisher: "Secker & Warburg",
      edition: "1st",
      language: "English",
      pageCount: 112,
      coverImageUrl: "https://covers.openlibrary.org/b/id/11153227-L.jpg",
      likeCount: 2,
      available: true,
      status: "available",
    },
    {
      title: "The Hobbit",
      ISBN: "978-0547928227",
      author: tolkien._id,
      genre: "Fantasy",
      type: "Hardcover",
      publishedYear: 1937,
      publisher: "George Allen & Unwin",
      edition: "1st",
      language: "English",
      pageCount: 310,
      coverImageUrl: "https://covers.openlibrary.org/b/id/6979861-L.jpg",
      likeCount: 6,
      available: false,
      status: "borrowed",
    },
    {
      title: "The Fellowship of the Ring",
      ISBN: "978-0618346257",
      author: tolkien._id,
      genre: "Fantasy",
      type: "Paperback",
      publishedYear: 1954,
      publisher: "George Allen & Unwin",
      edition: "1st",
      language: "English",
      pageCount: 423,
      coverImageUrl: "https://covers.openlibrary.org/b/id/8231856-L.jpg",
      likeCount: 3,
      available: true,
      status: "available",
    },
    {
      title: "Harry Potter and the Philosopher's Stone",
      ISBN: "978-0439708180",
      author: rowling._id,
      genre: "Fantasy",
      type: "Hardcover",
      publishedYear: 1997,
      publisher: "Bloomsbury",
      edition: "1st",
      language: "English",
      pageCount: 223,
      coverImageUrl: "https://covers.openlibrary.org/b/id/7984916-L.jpg",
      likeCount: 9,
      available: false,
      status: "borrowed",
    },
    {
      title: "Harry Potter and the Chamber of Secrets",
      ISBN: "978-0439064873",
      author: rowling._id,
      genre: "Fantasy",
      type: "Paperback",
      publishedYear: 1998,
      publisher: "Bloomsbury",
      edition: "1st",
      language: "English",
      pageCount: 251,
      coverImageUrl: "https://covers.openlibrary.org/b/id/8232004-L.jpg",
      likeCount: 5,
      available: true,
      status: "available",
    },
    {
      title: "Murder on the Orient Express",
      ISBN: "978-0062693662",
      author: christie._id,
      genre: "Crime Mystery",
      type: "Paperback",
      publishedYear: 1934,
      publisher: "Collins Crime Club",
      edition: "1st",
      language: "English",
      pageCount: 256,
      coverImageUrl: "https://covers.openlibrary.org/b/id/8231996-L.jpg",
      likeCount: 1,
      available: true,
      status: "available",
    },
    {
      title: "And Then There Were None",
      ISBN: "978-0062073488",
      author: christie._id,
      genre: "Crime Mystery",
      type: "Hardcover",
      publishedYear: 1939,
      publisher: "Collins Crime Club",
      edition: "1st",
      language: "English",
      pageCount: 272,
      coverImageUrl: "https://covers.openlibrary.org/b/id/8231982-L.jpg",
      likeCount: 7,
      available: true,
      status: "available",
    },
  ]);

  return {
    book1: books[0],
    book3: books[2],
    book5: books[4],
  };
};

const seedTransactions = async ({ adminUser, regularUser }, { book1, book3, book5 }) => {
  const now = new Date();
  const pastBorrow = daysFromNow(-20);
  const pastDue = new Date(pastBorrow);
  pastDue.setDate(pastDue.getDate() + 14);
  const activeDue = daysFromNow(14);

  await Transaction.insertMany([
    {
      userId: regularUser._id,
      bookId: book1._id,
      borrowDate: pastBorrow,
      dueDate: pastDue,
      returnDate: new Date(pastBorrow.getTime() + 10 * 24 * 60 * 60 * 1000),
      status: "returned",
      amountPaid: 4.5,
      renewalCount: 1,
      renewals: [
        {
          renewedAt: new Date(pastBorrow.getTime() + 5 * 24 * 60 * 60 * 1000),
          previousDueDate: pastDue,
          newDueDate: new Date(pastDue.getTime() + 7 * 24 * 60 * 60 * 1000),
          renewedBy: regularUser._id,
        },
      ],
    },
    {
      userId: regularUser._id,
      bookId: book3._id,
      borrowDate: pastBorrow,
      dueDate: pastDue,
      status: "overdue",
    },
    {
      userId: adminUser._id,
      bookId: book5._id,
      borrowDate: now,
      dueDate: activeDue,
      status: "borrowed",
    },
  ]);
};

const seedHolds = async ({ regularUser }, { book3 }) => {
  await Hold.insertMany([
    {
      userId: regularUser._id,
      bookId: book3._id,
      status: "queued",
      queuePosition: 1,
      requestedAt: daysFromNow(-2),
    },
  ]);
};

const seed = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("Connected to MongoDB");

    await Promise.all([
      User.deleteMany({}),
      Author.deleteMany({}),
      Book.deleteMany({}),
      Transaction.deleteMany({}),
      Hold.deleteMany({}),
    ]);

    const users = await seedUsers();
    const authors = await seedAuthors();
    const books = await seedBooks(authors);

    await seedTransactions(users, books);
    await seedHolds(users, books);

    console.log("Seed complete. Default credentials:");
    console.log("Admin  -> Email: admin@isomero.com | Password: admin123");
    console.log("User   -> Email: john@example.com  | Password: user123");

    await mongoose.disconnect();
    process.exit(0);
  } catch (error) {
    console.error("Seed failed:", error);
    await mongoose.disconnect();
    process.exit(1);
  }
};

seed();

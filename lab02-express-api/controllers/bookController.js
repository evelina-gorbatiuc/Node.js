const books = require('../models/bookModel');
const authors = require('../models/authorModel');

const getAllBooks = (req, res) => {
  const { genre, year } = req.query;
  let result = books;

  if (genre) {
    result = result.filter(b => b.genre.toLowerCase() === genre.toLowerCase());
  }
  if (year) {
    result = result.filter(b => b.year === Number(year));
  }

  res.json(result);
};

const searchBooks = (req, res) => {
  const { title } = req.query;
  if (!title) {
    return res.status(400).json({ error: 'title query parameter is required' });
  }
  const result = books.filter(b => b.title.toLowerCase().includes(title.toLowerCase()));
  res.json(result);
};

const getBookById = (req, res) => {
  const book = books.find(b => b.id === Number(req.params.id));
  if (!book) return res.status(404).json({ error: 'Book not found' });
  res.json(book);
};

const createBook = (req, res) => {
  const { title, authorId, genre, year } = req.body;

  if (!title || !authorId || !genre || !year) {
    return res.status(400).json({ error: 'title, authorId, genre and year are required' });
  }
  if (!authors.find(a => a.id === Number(authorId))) {
    return res.status(400).json({ error: 'Author not found' });
  }

  const newBook = {
    id: books.length ? Math.max(...books.map(b => b.id)) + 1 : 1,
    title,
    authorId: Number(authorId),
    genre,
    year: Number(year)
  };
  books.push(newBook);
  res.status(201).json(newBook);
};

const updateBook = (req, res) => {
  const book = books.find(b => b.id === Number(req.params.id));
  if (!book) return res.status(404).json({ error: 'Book not found' });

  const { title, authorId, genre, year } = req.body;

  if (authorId !== undefined && !authors.find(a => a.id === Number(authorId))) {
    return res.status(400).json({ error: 'Author not found' });
  }

  if (title !== undefined) book.title = title;
  if (authorId !== undefined) book.authorId = Number(authorId);
  if (genre !== undefined) book.genre = genre;
  if (year !== undefined) book.year = Number(year);

  res.json(book);
};

const deleteBook = (req, res) => {
  const index = books.findIndex(b => b.id === Number(req.params.id));
  if (index === -1) return res.status(404).json({ error: 'Book not found' });

  const deleted = books.splice(index, 1)[0];
  res.json(deleted);
};

const getStatistics = (req, res) => {
  const genres = new Set(books.map(b => b.genre));
  const newest = books.length ? books.reduce((a, b) => (b.year > a.year ? b : a)) : null;
  const oldest = books.length ? books.reduce((a, b) => (b.year < a.year ? b : a)) : null;

  res.json({
    booksCount: books.length,
    authorsCount: authors.length,
    genresCount: genres.size,
    newestBook: newest,
    oldestBook: oldest
  });
};

module.exports = {
  getAllBooks,
  searchBooks,
  getBookById,
  createBook,
  updateBook,
  deleteBook,
  getStatistics
};
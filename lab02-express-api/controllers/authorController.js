const authors = require('../models/authorModel');
const books = require('../models/bookModel');

const getAllAuthors = (req, res) => {
  res.json(authors);
};

const getAuthorById = (req, res) => {
  const author = authors.find(a => a.id === Number(req.params.id));
  if (!author) return res.status(404).json({ error: 'Author not found' });
  res.json(author);
};

const getAuthorBooks = (req, res) => {
  const id = Number(req.params.id);
  const author = authors.find(a => a.id === id);
  if (!author) return res.status(404).json({ error: 'Author not found' });
  res.json(books.filter(b => b.authorId === id));
};

module.exports = { getAllAuthors, getAuthorById, getAuthorBooks };
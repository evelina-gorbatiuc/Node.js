const express = require('express');
const router = express.Router();
const {
  getAllAuthors,
  getAuthorById,
  getAuthorBooks
} = require('../controllers/authorController');

router.get('/', getAllAuthors);
router.get('/:id', getAuthorById);
router.get('/:id/books', getAuthorBooks);

module.exports = router;
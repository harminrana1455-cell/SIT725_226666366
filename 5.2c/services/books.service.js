
const Book = require('../models/book.model');

const getAllBooks = async () => {
  return await Book.find({});
};

const getBookById = async (id) => {
  return await Book.findOne({ id: id });
};

// Create a new book
const createBook = async (bookData) => {
  const book = new Book(bookData);
  return await book.save();
};

// Update an existing book
const updateBook = async (id, updateData) => {
  const allowedFields = [
    'title',
    'author',
    'year',
    'genre',
    'summary',
    'price'
  ];

  const fields = Object.keys(updateData);

  const invalidFields = fields.filter(
    field => !allowedFields.includes(field)
  );

  if (invalidFields.length > 0) {
    const error = new Error(
      `Invalid or immutable fields: ${invalidFields.join(', ')}`
    );
    error.status = 400;
    throw error;
  }

  return await Book.findOneAndUpdate(
    { id: id },
    { $set: updateData },
    {
      new: true,
      runValidators: true,
      context: 'query'
    }
  );
};

module.exports = {
  getAllBooks,
  getBookById,
  createBook,
  updateBook
};


const booksService = require('../services/books.service');

const STUDENT_ID = 's226666366';

const allowedFields = [
  'id',
  'title',
  'author',
  'year',
  'genre',
  'summary',
  'price'
];

const updateFields = [
  'title',
  'author',
  'year',
  'genre',
  'summary',
  'price'
];

// Standardised JSON response with student ID marker
const sendResponse = (res, statusCode, responseData) => {
  return res.status(statusCode).json({
    ...responseData,
    developedBy: STUDENT_ID
  });
};

const validateRequest = (body, isUpdate = false) => {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return 'Request body must be a JSON object';
  }

  const permittedFields = isUpdate ? updateFields : allowedFields;

  const unknownFields = Object.keys(body).filter(
    field => !permittedFields.includes(field)
  );

  if (unknownFields.length > 0) {
    return `Unknown or immutable fields: ${unknownFields.join(', ')}`;
  }

  const stringFields = isUpdate
    ? ['title', 'author', 'genre', 'summary', 'price']
    : ['id', 'title', 'author', 'genre', 'summary', 'price'];

  for (const field of stringFields) {
    if (
      Object.prototype.hasOwnProperty.call(body, field) &&
      typeof body[field] !== 'string'
    ) {
      return `${field} must be a string`;
    }
  }

  if (
    Object.prototype.hasOwnProperty.call(body, 'year') &&
    typeof body.year !== 'number'
  ) {
    return 'year must be a number';
  }

  return null;
};

// GET all books
const getAllBooks = async (req, res) => {
  try {
    const books = await booksService.getAllBooks();

    return sendResponse(res, 200, {
      statusCode: 200,
      data: books,
      message: 'Books retrieved successfully'
    });
  } catch (error) {
    return sendResponse(res, 500, {
      statusCode: 500,
      message: 'Error retrieving books',
      error: error.message
    });
  }
};

// GET book by ID
const getBookById = async (req, res) => {
  try {
    const book = await booksService.getBookById(req.params.id);

    if (!book) {
      return sendResponse(res, 404, {
        statusCode: 404,
        message: `Book with id '${req.params.id}' not found`
      });
    }

    return sendResponse(res, 200, {
      statusCode: 200,
      data: book,
      message: 'Book retrieved successfully'
    });
  } catch (error) {
    return sendResponse(res, 500, {
      statusCode: 500,
      message: 'Error retrieving book',
      error: error.message
    });
  }
};

// POST create a new book
const createBook = async (req, res) => {
  try {
    const validationError = validateRequest(req.body);

    if (validationError) {
      return sendResponse(res, 400, {
        statusCode: 400,
        message: validationError
      });
    }

    const book = await booksService.createBook(req.body);

    return sendResponse(res, 201, {
      statusCode: 201,
      data: book,
      message: 'Book created successfully'
    });
  } catch (error) {
    if (error.code === 11000) {
      return sendResponse(res, 409, {
        statusCode: 409,
        message: 'A book with this ID already exists'
      });
    }

    if (
      error.name === 'ValidationError' ||
      error.name === 'CastError'
    ) {
      return sendResponse(res, 400, {
        statusCode: 400,
        message: 'Book validation failed',
        error: error.message
      });
    }

    return sendResponse(res, 500, {
      statusCode: 500,
      message: 'Error creating book',
      error: error.message
    });
  }
};

// PUT update an existing book
const updateBook = async (req, res) => {
  try {
    const validationError = validateRequest(req.body, true);

    if (validationError) {
      return sendResponse(res, 400, {
        statusCode: 400,
        message: validationError
      });
    }

    const book = await booksService.updateBook(
      req.params.id,
      req.body
    );

    if (!book) {
      return sendResponse(res, 404, {
        statusCode: 404,
        message: `Book with id '${req.params.id}' not found`
      });
    }

    return sendResponse(res, 200, {
      statusCode: 200,
      data: book,
      message: 'Book updated successfully'
    });
  } catch (error) {
    if (
      error.status === 400 ||
      error.name === 'ValidationError' ||
      error.name === 'CastError'
    ) {
      return sendResponse(res, 400, {
        statusCode: 400,
        message: 'Book update validation failed',
        error: error.message
      });
    }

    return sendResponse(res, 500, {
      statusCode: 500,
      message: 'Error updating book',
      error: error.message
    });
  }
};

module.exports = {
  getAllBooks,
  getBookById,
  createBook,
  updateBook
};


const mongoose = require('mongoose');

const currentYear = new Date().getFullYear();

const bookSchema = new mongoose.Schema(
  {
    id: {
      type: String,
      required: [true, 'Book ID is required'],
      unique: true,
      trim: true,
      minlength: [2, 'Book ID must contain at least 2 characters'],
      maxlength: [20, 'Book ID cannot exceed 20 characters'],
      match: [/^[a-zA-Z0-9-]+$/, 'Book ID can only contain letters, numbers and hyphens']
    },

    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true,
      minlength: [1, 'Title cannot be empty'],
      maxlength: [150, 'Title cannot exceed 150 characters']
    },

    author: {
      type: String,
      required: [true, 'Author is required'],
      trim: true,
      minlength: [2, 'Author must contain at least 2 characters'],
      maxlength: [100, 'Author cannot exceed 100 characters']
    },

    year: {
      type: Number,
      required: [true, 'Publication year is required'],
      min: [1000, 'Publication year must be at least 1000'],
      max: [currentYear, 'Publication year cannot be in the future'],
      validate: {
        validator: Number.isInteger,
        message: 'Publication year must be a whole number'
      }
    },

    genre: {
      type: String,
      required: [true, 'Genre is required'],
      trim: true,
      minlength: [2, 'Genre must contain at least 2 characters'],
      maxlength: [50, 'Genre cannot exceed 50 characters']
    },

    summary: {
      type: String,
      required: [true, 'Summary is required'],
      trim: true,
      minlength: [10, 'Summary must contain at least 10 characters'],
      maxlength: [2000, 'Summary cannot exceed 2000 characters']
    },

    price: {
      type: mongoose.Schema.Types.Decimal128,
      required: [true, 'Price is required'],
      get: (v) => (v ? v.toString() : v),
      validate: {
        validator: function (value) {
          if (value == null) return false;

          const priceString = value.toString();

          if (!/^(?:0|[1-9]\d{0,4})(?:\.\d{1,2})?$/.test(priceString)) {
            return false;
          }

          const numericPrice = Number(priceString);

          return Number.isFinite(numericPrice) &&
            numericPrice > 0 &&
            numericPrice <= 10000;
        },
        message: 'Price must be greater than 0, at most 10000, and have no more than 2 decimal places'
      }
    }
  },
  {
    toJSON: { getters: true },
    toObject: { getters: true }
  }
);

module.exports = mongoose.model('Book', bookSchema);

const express = require('express');
const path = require('path');
const mongoose = require('mongoose');
const booksRoutes = require('./routes/books.routes');

const app = express();
const PORT = process.env.PORT || 3000;
const MONGO_URI = 'mongodb://localhost:27017/sit725_books';

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

app.use('/api/books', booksRoutes);

mongoose
  .connect(MONGO_URI)
  .then(() => {
    console.log('Connected to MongoDB at', MONGO_URI);
    app.listen(PORT, () => {
      console.log(`Server is running at http://localhost:${PORT}`);
    });
  })
  .catch((err) => {
    console.error('Failed to connect to MongoDB:', err);
  });
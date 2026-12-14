
const express = require('express');
const path = require('path');
const mongoose = require('mongoose');
const booksRoutes = require('./routes/books.routes');

const app = express();
const PORT = process.env.PORT || 3000;
const MONGO_URI = 'mongodb://localhost:27017/sit725_books';

// Middleware
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// Deakin student identification marker
app.use((req, res, next) => {
  const originalJson = res.json.bind(res);

  res.json = (data) => {
    if (data && typeof data === 'object' && !Array.isArray(data)) {
      data.developedBy = 's226666366';
    }

    return originalJson(data);
  };

  next();
});

// Books API routes
app.use('/api/books', booksRoutes);

// Assessment integrity-check endpoint
app.get('/api/integrity-check42', (req, res) => {
  res.status(204).end();
});

// Connect to MongoDB and start server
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

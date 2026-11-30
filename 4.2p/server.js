const express = require('express');
const mongoose = require('mongoose');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(express.static(path.join(__dirname, 'public')));
app.use(express.json());
app.use(express.urlencoded({ extended: false }));

// MongoDB Connection
mongoose.connect('mongodb://127.0.0.1:27017/eventhubDB')
    .then(() => console.log('Connected to MongoDB: eventhubDB'))
    .catch(err => console.error('MongoDB connection error:', err));

// Custom Schema & Model
const eventSchema = new mongoose.Schema({
    title: { type: String, required: true },
    category: { type: String, required: true },
    venue: { type: String, required: true },
    maxPlayers: { type: Number, required: true },
    image: { type: String, default: 'https://images.unsplash.com/photo-1511882150382-421056c89033?w=600' },
    description: { type: String, required: true }
});

const Event = mongoose.model('Event', eventSchema);

// GET all events from MongoDB
app.get('/api/events', async (req, res) => {
    try {
        const events = await Event.find({});
        res.status(200).json({ statusCode: 200, data: events, message: 'Success' });
    } catch (err) {
        res.status(500).json({ statusCode: 500, message: err.message });
    }
});

// POST a new event to MongoDB
app.post('/api/events', async (req, res) => {
    try {
        const newEvent = new Event(req.body);
        const savedEvent = await newEvent.save();
        res.status(201).json({ statusCode: 201, data: savedEvent, message: 'Event added' });
    } catch (err) {
        res.status(400).json({ statusCode: 400, message: err.message });
    }
});

app.listen(PORT, () => {
    console.log(`EventHub server running at http://localhost:${PORT}`);
});
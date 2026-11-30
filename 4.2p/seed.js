const mongoose = require('mongoose');

mongoose.connect('mongodb://127.0.0.1:27017/eventhubDB');

const eventSchema = new mongoose.Schema({
    title: String,
    category: String,
    venue: String,
    maxPlayers: Number,
    image: String,
    description: String
});

const Event = mongoose.model('Event', eventSchema);

const sampleEvents = [
    {
        title: "The Ultimate Game Course",
        category: "Outdoor Strategy",
        venue: "Ahmedabad Arena",
        maxPlayers: 40,
        image: "https://images.unsplash.com/photo-1511882150382-421056c89033?w=600",
        description: "Multi-stage physical and tactical relay featuring live checkpoints and team elimination rounds."
    },
    {
        title: "Minesweeper: Avery's Descent",
        category: "Tactical Grid",
        venue: "GIFT City Lawn",
        maxPlayers: 24,
        image: "https://images.unsplash.com/photo-1553481187-be93c21490a9?w=600",
        description: "Life-sized deduction grid where squads navigate hidden hazards using logic clues."
    },
    {
        title: "Midnight Social Deduction",
        category: "Seated Mystery",
        venue: "The Arcen Studio",
        maxPlayers: 16,
        image: "https://images.unsplash.com/photo-1528605248644-14dd04022da1?w=600",
        description: "High-stakes bluffing and alliance game inspired by classic street social games."
    }
];

async function seedDB() {
    await Event.deleteMany({});
    await Event.insertMany(sampleEvents);
    console.log("Database seeded with custom EventHub records!");
    mongoose.connection.close();
}

seedDB();
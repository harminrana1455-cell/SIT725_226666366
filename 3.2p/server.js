const express = require('express');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// Serve static files from the public directory
app.use(express.static(path.join(__dirname, 'public')));
app.use(express.json());
app.use(express.urlencoded({ extended: false }));

// Domain Data: Live Experiential Events & Interactive Games
const cardList = [
  {
    title: "The Ultimate Game Course",
    image: "https://images.unsplash.com/photo-1511882150382-421056c89033?auto=format&fit=crop&w=800&q=80",
    link: "View Course Rules",
    description: "An outdoor physical and strategy obstacle course built for competing squads in Ahmedabad.",
    details: "Duration: 3 Hours | Team Size: 4-6 Players | Difficulty: High. Navigate checkpoints, solve logic ciphers, and outpace rival squads."
  },
  {
    title: "Minesweeper: Avery's Descent",
    image: "https://images.unsplash.com/photo-1553481187-be93c21490a9?auto=format&fit=crop&w=800&q=80",
    link: "Explore Grid Mechanics",
    description: "A real-world tactical grid deduction game where one misstep triggers a team reset.",
    details: "Duration: 90 Mins | Team Size: 2-4 Players | Difficulty: Medium. Players decode adjacent tile clues to map a safe path across a physical grid."
  },
  {
    title: "The Four Trials",
    image: "https://images.unsplash.com/photo-1528605248644-14dd04022da1?auto=format&fit=crop&w=800&q=80",
    link: "See Trial Breakdown",
    description: "Four consecutive arenas testing communication, memory, speed, and social deduction.",
    details: "Duration: 2 Hours | Team Size: 5 Players | Difficulty: Extreme. Teams must clear all four sequential stages before the countdown expires."
  }
];

// REST GET Endpoint consumed by the client
app.get('/api/events', (req, res) => {
  res.json({
    statusCode: 200,
    data: cardList,
    message: "Success"
  });
});

app.listen(PORT, () => {
  console.log(`SIT725 3.2P server running on http://localhost:${PORT}`);
});
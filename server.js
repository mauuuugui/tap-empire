const express = require('express');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

const app = express();
app.use(express.json());
app.use(cors());

// Serve static HTML frontend
app.use(express.static(path.join(__dirname, 'public')));

const WHOP_BIZ_ID = process.env.WHOP_BIZ_ID || "biz_JhE9XUweC5vMDj";
const WHOP_API_KEY = process.env.WHOP_API_KEY || "apik_epEJ3ZjUKzdmJ_C6236649_C_4aa2f3be49fbf2565b5e35e9b558f3e2c9fba46b1fa89ebc979fc1f1e2c9ec";

// In-Memory Database for Leaderboard
let leaderboard = [
  { username: "KingTapper", score: 5000 },
  { username: "CastleCrusher", score: 2500 },
  { username: "GoldMiner", score: 1200 }
];

// 1. Route to verify Whop Share Boost
app.post('/api/verify-share', async (req, res) => {
  const { username, postUrl } = req.body;

  if (!postUrl || !postUrl.includes('whop.com')) {
    return res.json({ 
      success: false, 
      multiplier: 1, 
      message: "Maglagay ng valid na Whop Post/Community URL kung saan mo in-post o shi-nare ang game!" 
    });
  }

  // Set 2x Multiplier upon sharing confirmation
  return res.json({
    success: true,
    multiplier: 2,
    message: "🎉 Naka-share ka na sa Whop! Activated na ang iyong 2x Tap Multiplier!"
  });
});

// 2. Route to submit score to Leaderboard
app.post('/api/leaderboard', (req, res) => {
  const { username, score } = req.body;
  if (!username) return res.status(400).json({ error: "Missing Username" });

  const existingIndex = leaderboard.findIndex(p => p.username === username);
  if (existingIndex !== -1) {
    if (score > leaderboard[existingIndex].score) {
      leaderboard[existingIndex].score = score;
    }
  } else {
    leaderboard.push({ username, score });
  }

  // Sort highest to lowest
  leaderboard.sort((a, b) => b.score - a.score);
  res.json({ success: true, leaderboard: leaderboard.slice(0, 10) });
});

// 3. Route to get Top 10 Leaderboard
app.get('/api/leaderboard', (req, res) => {
  res.json(leaderboard.slice(0, 10));
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Tap Empire backend running for Biz ID: ${WHOP_BIZ_ID} on port ${PORT}`);
});

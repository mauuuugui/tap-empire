const express = require('express');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

const app = express();
app.use(express.json());
app.use(cors());

// Pinag-isa para basahin ang index.html kahit nakalabas sa root folder
app.use(express.static(__dirname));

const WHOP_BIZ_ID = process.env.WHOP_BIZ_ID || "biz_JhE9XUweC5vMDj";
const WHOP_API_KEY = process.env.WHOP_API_KEY || "apik_epEJ3ZjUKzdmJ_C6236649_C_323f8a7e214307c4da7b0990b3cd8f08a3d2b1f9e3962daeb0c73d3952018a";

// In-Memory Database para sa Leaderboard
let leaderboard = [
  { username: "KingTapper", score: 5000 },
  { username: "CastleCrusher", score: 2500 },
  { username: "GoldMiner", score: 1200 }
];

// 1. Route para sa Whop Share Verification (2x Boost)
app.post('/api/verify-share', async (req, res) => {
  const { username, postUrl } = req.body;

  if (!postUrl || !postUrl.includes('whop.com')) {
    return res.json({ 
      success: false, 
      multiplier: 1, 
      message: "Maglagay ng valid na Whop Post/Community URL kung saan mo in-post ang game!" 
    });
  }

  return res.json({
    success: true,
    multiplier: 2,
    message: "🎉 Naka-share ka na sa Whop! Activated na ang iyong 2x Tap Multiplier!"
  });
});

// 2. Route para mag-submit ng score sa Leaderboard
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

  leaderboard.sort((a, b) => b.score - a.score);
  res.json({ success: true, leaderboard: leaderboard.slice(0, 10) });
});

// 3. Route para kunin ang Top 10 Leaderboard
app.get('/api/leaderboard', (req, res) => {
  res.json(leaderboard.slice(0, 10));
});

// Fallback Route para siguradong mag-load ang index.html
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Tap Empire backend running for Biz ID: ${WHOP_BIZ_ID} on port ${PORT}`);
});



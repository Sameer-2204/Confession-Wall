// routes/myRecent.js
import express from 'express';
import Confession from '../models/Confession.js';

const router = express.Router();

const ensureAuth = (req, res, next) => {
  if (req.isAuthenticated()) return next();
  res.status(401).json({ error: 'Not authenticated' });
};

router.get('/', ensureAuth, async (req, res) => {
  try {
    const confessions = await Confession.find({ userId: req.user.googleId })
      .sort({ createdAt: -1 })
      .limit(5)
      .select('text createdAt');
    res.json(confessions); // This is an array (even if empty)
  } catch (err) {
    // In case of error, return empty array instead of error object to keep frontend happy
    res.status(500).json([]);
  }
});

export default router;
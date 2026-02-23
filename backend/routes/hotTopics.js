import express from 'express';
import Confession from '../models/Confession.js';

const router = express.Router();

router.get('/', async (req, res) => {
  try {
    const confessions = await Confession.find();
    const hashtagCount = {};

    confessions.forEach(c => {
      const words = c.text.split(' ');
      words.forEach(word => {
        if (word.startsWith('#')) {
          hashtagCount[word] = (hashtagCount[word] || 0) + 1;
        }
      });
    });

    // Convert to array, sort by count, take top 5
    const hot = Object.entries(hashtagCount)
      .map(([topic, count]) => ({ topic, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);

    res.json(hot);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
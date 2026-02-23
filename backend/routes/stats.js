import express from 'express';
import Confession from '../models/Confession.js';

const router = express.Router();

router.get('/', async (req, res) => {
  try {
    const totalConfessions = await Confession.countDocuments();
    const confessions = await Confession.find();
    const supportGiven = confessions.reduce((acc, c) => 
      acc + c.reactions.like + c.reactions.love + c.reactions.laugh, 0
    );
    const campusesOnline = 12; // Static for now; you can make dynamic later

    res.json({ totalConfessions, supportGiven, campusesOnline });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
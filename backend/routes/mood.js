import express from 'express';
const router = express.Router();

router.get('/', (req, res) => {
  // For now, return static percentages
  res.json({ stressed: 60, happy: 25 });
});

export default router;
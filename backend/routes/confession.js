import express from 'express'
const router = express.Router();
import Confession from '../models/Confession.js'
import bcrypt from 'bcryptjs'

const ensureAuth = (req, res, next) => {
    if (req.isAuthenticated()) return next();
    res.status(401).json({ error: 'Not Authenticated' });
}

// GET /?filter=trending|class
import User from '../models/User.js'; // Import User model

router.get('/', async (req, res) => {
    try {
        const { filter } = req.query;
        let confessions = [];

        if (filter === 'trending') {
            confessions = await Confession.aggregate([
                {
                    $addFields: {
                        totalReactions: { $add: ["$reactions.like", "$reactions.love", "$reactions.laugh"] }
                    }
                },
                { $sort: { totalReactions: -1 } }
            ]);
        } else if (filter === 'class') {
            confessions = await Confession.find({ vibe: 'study' }).sort({ createdAt: -1 });
        } else {
            confessions = await Confession.find().sort({ createdAt: -1 });
        }

        // --- Pseudonym Mapping Logic ---
        // 1. Extract all unique userIds (which are GoogleIs strings)
        const userGoogleIds = [...new Set(confessions.map(c => c.userId))];

        // 2. Fetch Users with these GoogleIds (only need googleId and pseudonym)
        const users = await User.find({ googleId: { $in: userGoogleIds } }).select('googleId pseudonym');

        // 3. Create a map for quick lookup: { "googleId123": "Neon Tiger #123" }
        const userMap = {};
        users.forEach(u => {
            userMap[u.googleId] = u.pseudonym || 'Anonymous';
        });

        // 4. Attach pseudonym to each confession object
        // Note: Mongoose docs are immutable by default, so we might need to use .lean() or convert to object
        // But since we are modifying the response array which might be POJOs from aggregate, let's be safe.
        const enhancedConfessions = confessions.map(c => {
            const confObj = c.toObject ? c.toObject() : c; // Handle Mongoose doc vs Aggregate result
            return {
                ...confObj,
                authorPseudonym: userMap[c.userId] || 'Anonymous' // Add the new field
            };
        });

        res.json(enhancedConfessions);
    } catch (err) {
        res.status(500).json({ message: err.message })
    }
})

// GET /my-history
router.get('/my-history', ensureAuth, async (req, res) => {
    try {
        const confessions = await Confession.find({ userId: req.user.googleId }).sort({ createdAt: -1 });

        // For my-history, show MY real name and MY pseudonym
        const enhancedConfessions = confessions.map(c => {
            const confObj = c.toObject ? c.toObject() : c;
            return {
                ...confObj,
                authorPseudonym: req.user.pseudonym, // My pseudonym
                authorName: req.user.name, // My real name (Only visible to me in this route)
                isMine: true
            };
        });

        res.json(enhancedConfessions);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// GET /saved
router.get('/saved', ensureAuth, async (req, res) => {
    try {
        // Populate savedConfessions
        const user = await req.user.populate('savedConfessions');
        const savedConfessions = user.savedConfessions;

        if (!savedConfessions || savedConfessions.length === 0) {
            return res.json([]);
        }

        // We need to fetch author details for these saved confessions
        // 1. Extract authors
        const userGoogleIds = [...new Set(savedConfessions.map(c => c.userId))];

        // 2. Fetch Users
        const users = await User.find({ googleId: { $in: userGoogleIds } }).select('googleId pseudonym');
        const userMap = {};
        users.forEach(u => {
            userMap[u.googleId] = u.pseudonym || 'Anonymous';
        });

        // 3. Attach pseudonyms
        const enhancedConfessions = savedConfessions.map(c => {
            const confObj = c.toObject ? c.toObject() : c;
            return {
                ...confObj,
                authorPseudonym: userMap[c.userId] || 'Anonymous'
            };
        });

        res.json(enhancedConfessions);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});


// GET /stats
router.get('/stats', async (req, res) => {
    try {
        const totalConfessions = await Confession.countDocuments();
        // Sum of all reactions (like + love + laugh) as "support given"
        const confessions = await Confession.find();
        const supportGiven = confessions.reduce((acc, c) =>
            acc + c.reactions.like + c.reactions.love + c.reactions.laugh, 0
        );
        const campusesOnline = 12; // You can make this dynamic later (e.g., count distinct userIds active in last 24h)

        res.json({ totalConfessions, supportGiven, campusesOnline });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

//new confession
router.post('/', ensureAuth, async (req, res) => {
    try {
        const { text, secretCode, vibe } = req.body;
        if (!text || !secretCode || secretCode.length < 4) {
            return res.status(400).json({ error: 'Text and secret code (min 4 characters required' })
        }
        const hashedCode = await bcrypt.hash(secretCode, 10);
        const confession = new Confession({
            text,
            secretCode: hashedCode,
            userId: req.user.googleId,
            vibe: vibe || 'secret'
        })
        await confession.save();
        res.status(201).json(confession);
    } catch (err) {
        res.status(500).json({ error: err.message })
    }
})

//reaction
router.post('/:id/react', async (req, res) => {
    try {
        const { reaction } = req.body;
        if (!['like', 'love', 'laugh'].includes(reaction)) {
            return res.status(400).json({ error: 'Invalid reaction' })
        }
        // Use 'reactions' (plural) to match Schema
        const update = { $inc: { [`reactions.${reaction}`]: 1 } };
        const confession = await Confession.findByIdAndUpdate(req.params.id, update, { new: true });
        if (!confession) return res.status(404).json({ error: 'Confession not found' });
        res.json(confession);
    } catch (err) {
        res.status(500).json({ error: err.message })
    }
})

// Toggle Save
router.post('/:id/save', ensureAuth, async (req, res) => {
    try {
        const confessionId = req.params.id;
        const user = req.user;

        const index = user.savedConfessions.indexOf(confessionId);
        if (index === -1) {
            user.savedConfessions.push(confessionId);
        } else {
            user.savedConfessions.splice(index, 1);
        }
        await user.save();
        res.json(user.savedConfessions);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

router.put('/:id', ensureAuth, async (req, res) => {
    try {
        const { text, secretCode } = req.body;
        const confession = await Confession.findById(req.params.id);
        if (!confession) return res.status(404).json({ error: 'Confession not found' });

        if (confession.userId !== req.user.googleId) {
            return res.status(403).json({ error: 'You do not own this confession' })
        }

        // Fixed typo: compare instead of compaare
        const valid = await bcrypt.compare(secretCode, confession.secretCode);
        if (!valid) return res.status(401).json({ error: 'Invalid secret Code' });

        confession.text = text;
        await confession.save();
        res.json(confession);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
})

router.delete('/:id', ensureAuth, async (req, res) => {
    try {
        const { secretCode } = req.body;
        const confession = await Confession.findById(req.params.id);
        if (!confession) return res.status(404).json({ error: 'Confession not found' });

        if (confession.userId !== req.user.googleId) {
            return res.status(403).json({ error: 'You do not own this confession' })
        }

        // Fixed typo: compare instead of compaare
        const valid = await bcrypt.compare(secretCode, confession.secretCode);
        if (!valid) return res.status(401).json({ error: 'Invalid secret code' });

        await confession.deleteOne();
        res.json({ message: 'Confession deleted', id: req.params.id })
    } catch (err) {
        res.status(500).json({ error: err.message })
    }
})

export default router;
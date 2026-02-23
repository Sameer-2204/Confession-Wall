import dotenv from 'dotenv';
import express from 'express';
import mongoose from 'mongoose';
import session from 'express-session';
import cors from 'cors';
import MongoStore from 'connect-mongo';

import passport from './config/passport.js';
import authRoutes from './routes/auth.js';
import confessionRoutes from './routes/confession.js';
import statsRoutes from './routes/stats.js';
import hotTopicsRoutes from './routes/hotTopics.js';
import moodRoutes from './routes/mood.js';
import myRecentRoutes from './routes/myRecent.js';

dotenv.config();

const app = express();

// 1. Middleware
app.use((req, res, next) => {
  console.log(`[DEBUG] Incoming Request: ${req.method} ${req.url}`);
  next();
});

app.use(cors({
  origin: process.env.CLIENT_URL,
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// 2. Session
const sessionStore = MongoStore.create({ mongoUrl: process.env.MONGO_URI });
sessionStore.on('error', function (error) {
  console.log('[DEBUG] Session Store Error:', error);
});

app.use(session({
  secret: process.env.SESSION_SECRET,
  resave: false,
  saveUninitialized: false, // Don't create session until something is stored
  store: sessionStore,
  cookie: {
    secure: false, // Set to true if using https
    httpOnly: true,
    maxAge: 24 * 60 * 60 * 1000 // 1 day
  }
}));

// 3. Passport (MUST BE AFTER SESSION)
app.use(passport.initialize());
app.use(passport.session());

// 4. DB
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log('MongoDB connected'))
  .catch(err => console.log(err));

// 5. Routes
app.use('/auth', authRoutes); // /auth/current_user
app.use('/confession', confessionRoutes);
app.use('/stats', statsRoutes);
app.use('/hot-topics', hotTopicsRoutes);
app.use('/campus-mood', moodRoutes);
app.use('/my-recent-confessions', myRecentRoutes);
app.use('/test', (req, res) => res.send('Server is working'));

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
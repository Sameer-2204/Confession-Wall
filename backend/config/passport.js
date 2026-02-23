import dotenv from 'dotenv';
dotenv.config();

import passport from "passport";
import { Strategy as GoogleStrategy } from "passport-google-oauth20";
import User from '../models/User.js';
import { generatePseudonym } from '../utils/nameGenerator.js';

passport.serializeUser((user, done) => {
    // console.log('[DEBUG] Serializing User:', user._id);
    done(null, user._id);
});

// ...

passport.deserializeUser(async (id, done) => {
    try {
        // console.log('[DEBUG] Deserializing User ID:', id);
        let user = await User.findById(id);
        if (!user) {
            console.log('[DEBUG] Deserialization failed: User not found');
            return done(null, false);
        }

        // Lazy migration: If user has no pseudonym, generate one now
        if (!user.pseudonym) {
            user.pseudonym = generatePseudonym();
            await user.save();
            console.log('[DEBUG] Assigned new pseudonym to existing user:', user.pseudonym);
        }

        done(null, user);
    } catch (err) {
        console.log('[DEBUG] Deserialization error:', err);
        done(err, null);
    }
});

passport.use(new GoogleStrategy({
    clientID: process.env.GOOGLE_CLIENT_ID,
    clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    callbackURL: 'http://localhost:5000/auth/google/callback'
}, async (accessToken, refreshToken, profile, done) => {
    try {
        let user = await User.findOne({ googleId: profile.id });
        if (!user) {
            const newPseudonym = generatePseudonym();
            console.log('[DEBUG] Creating new user with pseudonym:', newPseudonym);
            user = await User.create({
                googleId: profile.id,
                name: profile.displayName,
                email: profile.emails?.[0]?.value,
                avatar: profile.photos?.[0]?.value,
                pseudonym: newPseudonym
            });
        }
        done(null, user);
    } catch (err) {
        done(err, null);
    }
}
));

export default passport;
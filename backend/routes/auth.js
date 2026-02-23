import express from 'express';
import passport from "../config/passport.js";
const router = express.Router();

console.log('[DEBUG] Auth Routes Loaded');

router.get('/google', passport.authenticate('google', {
    scope: ['profile', 'email'],
    prompt: 'select_account' // Forces Google to show account picker
}));

router.get('/google/callback',
    passport.authenticate('google', { failureRedirect: `${process.env.CLIENT_URL}/login` }),
    (req, res) => {
        console.log('[DEBUG] Google Callback success. User:', req.user?._id);
        console.log('[DEBUG] Session ID:', req.sessionID);
        res.redirect(`${process.env.CLIENT_URL}`);
    });

router.get('/current_user', (req, res) => {
    console.log('[DEBUG] /current_user hit');
    console.log('[DEBUG] Session ID:', req.sessionID);
    console.log('[DEBUG] User in Req:', req.user?._id);
    console.log('[DEBUG] Is Authenticated:', req.isAuthenticated());

    if (req.user) {
        console.log('[DEBUG] Sending User data');
        res.json(req.user);
    } else {
        console.log('[DEBUG] Sending 401 Unauthorized');
        res.status(401).json({ user: null });
    }
});

router.get('/logout', (req, res) => {
    req.logout((err) => {
        if (err) return res.status(500).send('Logout error');
        // Explicitly destroy the session in the store
        req.session.destroy((err) => {
            if (err) console.log('Session destroy error:', err);
            res.clearCookie('connect.sid'); // Clear the cookie on the client
            res.redirect(process.env.CLIENT_URL);
        });
    });
});

export default router;
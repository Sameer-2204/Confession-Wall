import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
    googleId: { type: String, required: true, unique: true },
    name: String,
    email: String,
    avatar: String,
    pseudonym: { type: String, unique: true }, // e.g., "Neon Tiger #123"
    savedConfessions: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Confession' }]
});

export default mongoose.model('User', userSchema);
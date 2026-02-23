import mongoose from "mongoose";

const confessionSchema= new mongoose.Schema({
    text: {type: String, required: true},
    secretCode: {type: String, required: true},
    reactions: {
        like: {type: Number, default: 0},
        love: {type: Number, default: 0},
        laugh: {type: Number, default: 0}
    },
    createdAt: {type: Date, default: Date.now},
    userId: {type: String, required: true},
    vibe: { type: String, enum: ['crush', 'study', 'funny', 'secret'], default: 'secret' }
});

export default mongoose.model('Confession', confessionSchema);